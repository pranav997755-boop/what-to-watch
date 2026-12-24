// Uses YouTube's official API, with the visitor's own key, to see which titles creators are
// recommending. Only titles are counted; no videos are shown. A search costs 100 quota units
// (10,000 a day by default), so results are cached for the visit.
function youtubeKey() { return (localStorage.getItem("youtubeKey") || "").trim(); }
const buzzCache = new Map();

async function youtubeCall(path, params) {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${path}`);
  Object.entries({ ...params, key:youtubeKey() }).forEach(([k,v]) => url.searchParams.set(k, v));
  const res = await fetch(url, { signal:AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`YouTube ${res.status}`);
  return res.json();
}

// Titles and descriptions of "best ... to watch" videos for the chosen languages.
async function youtubeBuzz(a) {
  if (!youtubeKey()) return [];
  const langs = a.langs.length ? a.langs.slice(0, 3) : ["hi"];
  const what = a.format === "series" ? "web series" : "movies";
  const kind = a.fame === "gems" ? "underrated hidden gem" : "best";
  const genre = a.genre && a.genre !== "any" ? a.genre : "";
  const found = await Promise.all(langs.map(async lang => {
    const q = `${kind} ${LANGS[lang]} ${genre} ${what} to watch`.replace(/\s+/g, " ");
    if (buzzCache.has(q)) return buzzCache.get(q);
    const search = await youtubeCall("search", { part:"id", type:"video", q, maxResults:25, regionCode:"IN", safeSearch:"strict" });
    const ids = search.items.map(i => i.id.videoId).filter(Boolean);
    const details = ids.length ? await youtubeCall("videos", { part:"snippet", id:ids.join(",") }) : { items:[] };
    const videos = details.items.map(v => ({ channel:v.snippet.channelId, text:`${v.snippet.title}\n${v.snippet.description}`.toLowerCase() }));
    buzzCache.set(q, videos);
    return videos;
  }));
  return found.flat();
}

// How many different channels name this title. Very short names are skipped:
// words like "96" or "Court" turn up by accident.
function youtubeMentions(m, videos) {
  if (!videos?.length || !m.title || m.title.length < 6) return 0;
  const name = m.title.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const pattern = new RegExp(`(^|[^\\p{L}\\p{N}])${name}($|[^\\p{L}\\p{N}])`, "u");
  return new Set(videos.filter(v => pattern.test(v.text)).map(v => v.channel)).size;
}
