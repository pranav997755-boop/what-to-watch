"""Daily fetch of every film and series streaming in India on the supported apps. Writes catalogue.json.

Needs a TMDB key in the TMDB_KEY environment variable. Availability data is from JustWatch via TMDB.
If the fetch fails, the copy already published is kept.
"""
import datetime, json, os, pathlib, re, sys, time, urllib.error, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor

HERE = pathlib.Path(__file__).parent
OUT = HERE / "catalogue.json"
PUBLISHED = "https://pranav997755-boop.github.io/what-to-watch/catalogue.json"
KEY = os.environ.get("TMDB_KEY", "").strip()
PLATFORMS = {
    "netflix": r"^netflix", "prime": r"^amazon prime video", "jiohotstar": r"hotstar",
    "sonyliv": r"sony ?liv", "zee5": r"zee5", "aha": r"^aha", "sunnxt": r"sun ?nxt",
}
LANGS = set("en ko ja id zh th es fr de it pt tr fa ar hi ta te ml kn mr bn pa gu as".split())
# TMDB's series genres are broader than its film genres.
RENAME = {"Science Fiction": ["Sci-Fi"], "Action & Adventure": ["Action", "Adventure"],
          "Sci-Fi & Fantasy": ["Sci-Fi", "Fantasy"], "War & Politics": ["War"], "Kids": ["Family"]}
# Series have no Horror, Thriller or Romance genre at TMDB, so keywords fill the gap.
SERIES_KEYWORDS = {"Horror": "horror", "Thriller": "thriller", "Romance": "romance"}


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


def discover(pool, kind, filters, start=datetime.date(1900, 1, 1), end=None):
    """Every result for a query. TMDB stops at 500 pages, so big queries are split by release date."""
    end = end or datetime.date.today()
    field = "primary_release_date" if kind == "movie" else "first_air_date"
    query = dict(filters, watch_region="IN", include_adult="false", sort_by="popularity.desc",
                 with_watch_monetization_types="flatrate|free|ads",
                 **{f"{field}.gte": start.isoformat(), f"{field}.lte": end.isoformat()})
    first = tmdb(f"/discover/{kind}", page=1, **query)
    if first["total_pages"] > 500 and start < end:
        middle = start + (end - start) // 2
        return (discover(pool, kind, filters, start, middle)
                + discover(pool, kind, filters, middle + datetime.timedelta(days=1), end))
    rest = pool.map(lambda page: tmdb(f"/discover/{kind}", page=page, **query)["results"],
                    range(2, min(first["total_pages"], 500) + 1))
    return first["results"] + [r for page in rest for r in page]


def shorten(text, limit=170):
    text = " ".join((text or "").split())
    return text if len(text) <= limit else text[:limit].rsplit(" ", 1)[0] + "…"


def build(pool):
    titles = {}
    for kind in ("movie", "tv"):
        genres = {g["id"]: g["name"] for g in tmdb(f"/genre/{kind}/list")["genres"]}
        listed = tmdb(f"/watch/providers/{kind}", watch_region="IN")["results"]
        ids = {key: [p["provider_id"] for p in listed if re.search(match, p["provider_name"], re.I)]
               for key, match in PLATFORMS.items()}
        for platform, numbers in ids.items():
            if not numbers:
                continue
            for r in discover(pool, kind, {"with_watch_providers": "|".join(map(str, numbers))}):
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

        def mark(filters, apply):
            for r in discover(pool, kind, dict(filters, with_watch_providers=everywhere)):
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


def keep_published():
    try:
        with urllib.request.urlopen(PUBLISHED, timeout=60) as res:
            OUT.write_bytes(res.read())
        print("Kept the catalogue already published.")
    except OSError:
        print("No published catalogue to keep.")


if __name__ == "__main__":
    if not KEY:
        sys.exit(print("No TMDB_KEY set, so nothing was fetched."))
    try:
        with ThreadPoolExecutor(8) as pool:
            found = build(pool)
        if not found:
            raise ValueError("TMDB returned no titles")
    except Exception as error:
        # Never print the request address: it can carry the key.
        print(f"Fetch failed: {type(error).__name__} {getattr(error, 'code', '')}")
        keep_published()
        sys.exit(1)
    OUT.write_text(json.dumps({"updated": datetime.date.today().isoformat(), "titles": found},
                              ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    films = sum(not t["series"] for t in found)
    print(f"Saved {films} films and {len(found) - films} series.")
