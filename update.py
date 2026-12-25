"""Daily fetch of every film and series streaming in each supported country.

Writes catalogue.json (India) and catalogue-XX.json for the other countries. Needs a TMDB key in the
TMDB_KEY environment variable. Availability data is from JustWatch via TMDB. If a country's fetch
fails, the copy already published is kept.
"""
import datetime, json, os, pathlib, re, sys, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

HERE = pathlib.Path(__file__).parent
SITE = "https://pranav997755-boop.github.io/what-to-watch/"
KEY = os.environ.get("TMDB_KEY", "").strip()
# India first. The others match the countries offered at sign-up; JustWatch does not cover all of them.
REGIONS = "IN US GB CA AU AE SA SG ID JP KR DE BD NP LK".split()
PLATFORMS = {
    "netflix": r"^netflix", "prime": r"^amazon prime video", "jiohotstar": r"hotstar",
    "appletv": r"^apple tv(\+| plus)?$", "disney": r"^disney ?(\+|plus)$", "max": r"^(hbo )?max$",
    "hulu": r"^hulu", "paramount": r"^paramount ?(\+|plus)", "peacock": r"^peacock",
    "crunchyroll": r"^crunchyroll", "mubi": r"^mubi$", "lionsgate": r"^lionsgate ?play",
    "discovery": r"^discovery ?(\+|plus)", "sonyliv": r"sony ?liv", "zee5": r"zee5", "aha": r"^aha",
    "sunnxt": r"sun ?nxt", "hoichoi": r"^hoichoi", "viu": r"^viu$", "vidio": r"^vidio", "unext": r"^u-?next",
    "wavve": r"^wavve", "tving": r"^tving", "watcha": r"^watcha", "shahid": r"^shahid",
    "stan": r"^stan$", "crave": r"^crave", "iplayer": r"^bbc iplayer", "itvx": r"^itvx",
}
LANGS = set("en ko ja id zh th es fr de it pt tr fa ar hi ta te ml kn mr bn pa gu as".split())
# TMDB's series genres are broader than its film genres. "Kids" is kept so the app can tell them apart.
RENAME = {"Science Fiction": ["Sci-Fi"], "Action & Adventure": ["Action", "Adventure"],
          "Sci-Fi & Fantasy": ["Sci-Fi", "Fantasy"], "War & Politics": ["War"], "Kids": ["Kids", "Family"]}
# Series have no Horror, Thriller or Romance genre at TMDB, so keywords fill the gap.
SERIES_KEYWORDS = {"Horror": "horror", "Thriller": "thriller", "Romance": "romance"}


def filename(region):
    return "catalogue.json" if region == "IN" else f"catalogue-{region}.json"


def tmdb(path, **params):
    headers = {"Accept": "application/json"}
    if len(KEY) > 40:
        headers["Authorization"] = f"Bearer {KEY}"
    else:
        params["api_key"] = KEY
    url = f"https://api.themoviedb.org/3{path}?{urllib.parse.urlencode(params)}"
    for attempt in range(6):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=30) as res:
                return json.load(res)
        except OSError as error:
            if attempt == 5 or (isinstance(error, urllib.error.HTTPError) and error.code in (401, 403, 404)):
                raise
            time.sleep(2 ** attempt)


def discover(pool, kind, region, filters, start=datetime.date(1900, 1, 1), end=None):
    """Every result for a query. TMDB stops at 500 pages, so big queries are split by release date."""
    end = end or datetime.date.today()
    field = "primary_release_date" if kind == "movie" else "first_air_date"
    query = dict(filters, watch_region=region, include_adult="false", sort_by="popularity.desc",
                 with_watch_monetization_types="flatrate|free|ads",
                 **{f"{field}.gte": start.isoformat(), f"{field}.lte": end.isoformat()})
    first = tmdb(f"/discover/{kind}", page=1, **query)
    if first["total_pages"] > 500 and start < end:
        middle = start + (end - start) // 2
        return (discover(pool, kind, region, filters, start, middle)
                + discover(pool, kind, region, filters, middle + datetime.timedelta(days=1), end))
    rest = pool.map(lambda page: tmdb(f"/discover/{kind}", page=page, **query)["results"],
                    range(2, min(first["total_pages"], 500) + 1))
    return first["results"] + [r for page in rest for r in page]


def shorten(text, limit=170):
    text = " ".join((text or "").split())
    return text if len(text) <= limit else text[:limit].rsplit(" ", 1)[0] + "…"


def build(pool, region):
    titles = {}
    for kind in ("movie", "tv"):
        genres = {g["id"]: g["name"] for g in tmdb(f"/genre/{kind}/list")["genres"]}
        listed = tmdb(f"/watch/providers/{kind}", watch_region=region)["results"]
        # "... Amazon Channel" and the like are paid add-ons, not the app itself.
        ids = {key: [p["provider_id"] for p in listed if re.search(match, p["provider_name"], re.I)
                     and "channel" not in p["provider_name"].lower()]
               for key, match in PLATFORMS.items()}
        for platform, numbers in ids.items():
            if not numbers:
                continue
            for r in discover(pool, kind, region, {"with_watch_providers": "|".join(map(str, numbers))}):
                name = r.get("title") or r.get("name")
                date = r.get("release_date") or r.get("first_air_date") or ""
                lang = {"cn": "zh"}.get(r.get("original_language"), r.get("original_language"))
                if not name or not date or lang not in LANGS:
                    continue
                item = titles.get((kind, r["id"]))
                if not item:
                    names = [n for i in r.get("genre_ids", []) for n in RENAME.get(genres.get(i), [genres.get(i)]) if n]
                    votes = r.get("vote_count", 0)
                    item = titles[(kind, r["id"])] = {
                        "id": r["id"], "title": name, "date": date, "lang": lang, "series": int(kind == "tv"),
                        "genres": list(dict.fromkeys(names)), "apps": [], "votes": votes,
                        # A score from a handful of votes means little, so it is left out.
                        "rating": round(r.get("vote_average", 0), 1) if votes >= 10 else 0,
                        "poster": r.get("poster_path") or "", "story": shorten(r.get("overview")),
                        "length": 0, "age": 0,
                    }
                if platform not in item["apps"]:
                    item["apps"].append(platform)

        everywhere = "|".join(str(n) for numbers in ids.values() for n in numbers)
        if not everywhere:
            continue

        def mark(filters, apply):
            for r in discover(pool, kind, region, dict(filters, with_watch_providers=everywhere)):
                if (kind, r["id"]) in titles:
                    apply(titles[(kind, r["id"])])

        if kind == "movie":
            # Indian certificates: 2 is suitable for under 13, 1 for teenagers, 0 is unknown or adult.
            mark({"certification_country": "IN", "certification": "U|UA|UA 7+|UA 13+"}, lambda t: t.update(age=1))
            mark({"certification_country": "IN", "certification": "U"}, lambda t: t.update(age=2))
            for code, limits in ((3, {"with_runtime.gte": 161}), (2, {"with_runtime.gte": 126, "with_runtime.lte": 160}),
                                 (1, {"with_runtime.gte": 1, "with_runtime.lte": 125})):
                mark(limits, lambda t, code=code: t.update(length=code))
        else:
            for genre, word in SERIES_KEYWORDS.items():
                found = [k["id"] for k in tmdb("/search/keyword", query=word)["results"] if k["name"].lower() == word]
                if found:
                    mark({"with_keywords": "|".join(map(str, found))},
                         lambda t, genre=genre: genre in t["genres"] or t["genres"].append(genre))
    return sorted(titles.values(), key=lambda t: -t["votes"])


# IMDb and Rotten Tomatoes scores come from OMDb (CC BY-NC 4.0). Its free key allows 1,000 calls a day,
# so scores fill in over several weeks, the most voted-on titles first.
OMDB_KEY = os.environ.get("OMDB_KEY", "").strip()
DAILY_SCORES = 950


def omdb(imdb_id):
    url = "https://www.omdbapi.com/?" + urllib.parse.urlencode({"apikey": OMDB_KEY, "i": imdb_id})
    with urllib.request.urlopen(url, timeout=30) as res:
        return json.load(res)


def read_scores(data):
    """(IMDb score out of 10, Rotten Tomatoes percentage); 0 where there is none."""
    try:
        imdb = float(data.get("imdbRating"))
    except (TypeError, ValueError):
        imdb = 0
    rt = next((r["Value"] for r in data.get("Ratings", []) if r["Source"] == "Rotten Tomatoes"), "")
    return imdb, int(rt.rstrip("%")) if rt.rstrip("%").isdigit() else 0


def add_scores(titles, previous, today):
    """Scores for a list of titles, which may repeat a title once for each country."""
    unique = {}
    for t in titles:
        unique.setdefault((t["series"], t["id"]), []).append(t)
    for key, copies in unique.items():
        if key in previous:
            for t in copies:
                t["scores"] = previous[key]
    if not OMDB_KEY:
        return 0
    # Never checked first (India's most voted-on lead), then the longest since a check.
    queue = sorted(unique.values(), key=lambda c: c[0].get("scores", {}).get("on", ""))[:DAILY_SCORES]
    done = 0
    for copies in queue:
        t = copies[0]
        try:
            imdb_id = t.get("scores", {}).get("id") or tmdb(
                f"/{'tv' if t['series'] else 'movie'}/{t['id']}/external_ids").get("imdb_id")
            data = omdb(imdb_id) if imdb_id else {}
            if "limit" in data.get("Error", "").lower():
                break
            imdb, rt = read_scores(data)
            for copy in copies:
                copy["scores"] = {"id": imdb_id or "", "imdb": imdb, "rt": rt, "on": today}
            done += 1
        except Exception as error:
            # A refused key or a used-up allowance ends the run; the catalogue is still saved.
            print(f"Scores stopped: {type(error).__name__} {getattr(error, 'code', '')}")
            break
    return done


def published(name):
    try:
        with urllib.request.urlopen(SITE + name, timeout=60) as res:
            return res.read()
    except OSError:
        return None


def published_scores():
    try:
        return {(int(k[0]), int(k[2:])): v for k, v in json.loads(published("scores.json") or "{}").items()}
    except (ValueError, IndexError):
        return {}


def save(name, data):
    (HERE / name).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def more_filename(region):
    return filename(region).replace(".json", "-more.json")


def split(titles, today):
    """The app opens with the first list (what it is likely to suggest) and fetches the rest afterwards."""
    recent = (datetime.date.fromisoformat(today) - datetime.timedelta(days=90)).isoformat()
    first, rest, per_lang, new = [], [], {}, 0
    for t in titles:  # most voted-on first
        per_lang[t["lang"]] = per_lang.get(t["lang"], 0) + 1
        fresh = t["date"] >= recent and t["poster"] and new < 200
        new += bool(fresh)
        wanted = (fresh or per_lang[t["lang"]] <= 300 or (t["votes"] >= 100 and t["rating"] >= 6)
                  or (t["votes"] >= 20 and t["rating"] >= 7))
        (first if wanted else rest).append(t)
    return first, rest


def keep_published(region):
    for name in (filename(region), more_filename(region)):
        data = published(name)
        if data:
            (HERE / name).write_bytes(data)
            print(f"{region}: kept {name} as already published.")


if __name__ == "__main__":
    if not KEY:
        sys.exit(print("No TMDB_KEY set, so nothing was fetched."))
    found, failed = {}, []
    with ThreadPoolExecutor(8) as pool:
        for region in REGIONS:
            try:
                titles = build(pool, region)
                if titles:
                    found[region] = titles
                print(f"{region}: {len(titles)} titles")
            except Exception as error:
                # Never print the request address: it can carry the key.
                print(f"{region}: fetch failed: {type(error).__name__} {getattr(error, 'code', '')}")
                failed.append(region)
                keep_published(region)
    today = datetime.date.today().isoformat()
    previous = published_scores()
    everything = [t for titles in found.values() for t in titles]
    print(f"Scores checked today: {add_scores(everything, previous, today)}")
    # Kept in one file too, so a country that fails to load does not lose its scores.
    scores = {f"{series}:{number}": value for (series, number), value in previous.items()}
    scores.update({f"{t['series']}:{t['id']}": t["scores"] for t in everything if "scores" in t})
    save("scores.json", scores)
    for region, titles in found.items():
        first, rest = split(titles, today)
        save(more_filename(region), {"updated": today, "titles": rest})
        save(filename(region), {"updated": today, "titles": first, "more": more_filename(region)})
    sys.exit(1 if failed else 0)
