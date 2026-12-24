"""Daily check of what is streaming in India. Writes latest.json.

Needs a TMDB key in the TMDB_KEY environment variable. Availability data is from JustWatch via TMDB.
"""
import datetime, json, os, pathlib, re, sys, time, urllib.parse, urllib.request

HERE = pathlib.Path(__file__).parent
KEY = os.environ.get("TMDB_KEY", "").strip()
PLATFORMS = {
    "netflix": r"^netflix", "prime": r"^amazon prime video", "jiohotstar": r"hotstar",
    "sonyliv": r"sony ?liv", "zee5": r"zee5", "aha": r"^aha", "sunnxt": r"sun ?nxt",
}


def tmdb(path, **params):
    headers = {"Accept": "application/json"}
    if len(KEY) > 40:
        headers["Authorization"] = f"Bearer {KEY}"
    else:
        params["api_key"] = KEY
    url = f"https://api.themoviedb.org/3{path}?{urllib.parse.urlencode(params)}"
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=headers), timeout=20) as res:
                time.sleep(0.05)
                return json.load(res)
        except OSError:
            if attempt == 2:
                raise
            time.sleep(2)


def providers(kind, tmdb_id):
    region = tmdb(f"/{kind}/{tmdb_id}/watch/providers").get("results", {}).get("IN", {})
    names = [p["provider_name"] for group in ("flatrate", "free", "ads") for p in region.get(group, [])]
    return [key for key, match in PLATFORMS.items() if any(re.search(match, n, re.I) for n in names)]


def plain(text):
    return re.sub(r"\W+", "", text or "").lower()


def check_catalogue():
    found = {}
    for line in (HERE / "titles.txt").read_text(encoding="utf-8").split("\n"):
        if not line.strip():
            continue
        title, year, kind = line.strip().split("|")
        year_param = "first_air_date_year" if kind == "tv" else "year"
        results = tmdb(f"/search/{kind}", query=title, **{year_param: year}).get("results", [])
        # Only an exact name match counts, so another film's apps are never shown.
        match = next((r for r in results if plain(title) in
                      (plain(r.get("title") or r.get("name")), plain(r.get("original_title") or r.get("original_name")))), None)
        if match:
            found[f"{title}|{year}"] = providers(kind, match["id"])
    return found


def new_releases(today):
    fresh = []
    since = (today - datetime.timedelta(days=120)).isoformat()
    for kind, date_field in (("movie", "primary_release_date"), ("tv", "first_air_date")):
        genres = {g["id"]: g["name"] for g in tmdb(f"/genre/{kind}/list")["genres"]}
        results = tmdb(f"/discover/{kind}", watch_region="IN", with_watch_monetization_types="flatrate",
                       sort_by="popularity.desc", include_adult="false",
                       **{f"{date_field}.gte": since, f"{date_field}.lte": today.isoformat()}).get("results", [])
        for r in results:
            apps = providers(kind, r["id"])
            if not apps or not r.get("poster_path"):
                continue
            fresh.append({
                "title": r.get("title") or r.get("name"), "year": int((r.get("release_date") or r.get("first_air_date"))[:4]),
                "lang": r.get("original_language"), "type": "series" if kind == "tv" else "movie",
                "genres": [genres[i] for i in r.get("genre_ids", []) if i in genres],
                "poster": f"https://image.tmdb.org/t/p/w342{r['poster_path']}", "overview": r.get("overview", ""),
                "rating": 0, "providers": apps,
            })
    return fresh[:30]


if __name__ == "__main__":
    if not KEY:
        sys.exit(print("No TMDB_KEY set, so nothing was checked."))
    today = datetime.date.today()
    data = {"updated": today.isoformat(), "titles": check_catalogue(), "new": new_releases(today)}
    (HERE / "latest.json").write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
    print(f"Checked {len(data['titles'])} titles, found {len(data['new'])} new releases.")
