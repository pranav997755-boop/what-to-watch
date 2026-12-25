// Adds the full streaming catalogue (catalogue.json, written daily by update.py), if there is one.
let daily = null, catalogueRegion = "IN";

function fromCatalogue(t, updated) {
  const gem = t.rating >= 7 && t.votes >= 20 && t.votes <= 400;
  return {
    tmdb:t.id, title:t.title, year:+t.date.slice(0,4), date:t.date, lang:t.lang, type:t.series ? "series" : "movie",
    genres:t.genres, providers:t.apps.filter(p => PLATFORMS[p]), rating:t.rating, votes:t.votes,
    poster:t.poster && `https://image.tmdb.org/t/p/w342${t.poster}`, overview:t.story,
    imdbId:t.scores?.id || "", imdbScore:t.scores?.imdb || 0, rtScore:t.scores?.rt || 0,
    runtime:0, len:t.length, kid:t.age === 2, teen:t.age > 0, gem, hit:t.votes >= 300, sources:[], checked:updated
  };
}

async function loadDaily() {
  const region = catalogueRegion = REGION_CODES[getProfile()?.country || "India"] || "US";
  const get = code => fetch(code === "IN" ? "catalogue.json" : `catalogue-${code}.json`, { cache:"no-cache" });
  let res = await get(region);
  // JustWatch does not cover every country; India's list stands in.
  if (!res.ok && region !== "IN") res = await get("IN");
  if (!res.ok) return;   // no fetch has run yet
  const data = await res.json();
  const key = m => `${m.type}|${m.title.toLowerCase()}|${m.year}`;
  const ours = new Map(DEMO.map(m => [key(m), m]));
  const seen = new Set();
  const add = part => part.titles.forEach(t => {
    const full = fromCatalogue(t, part.updated), id = key(full), mine = ours.get(id);
    if (seen.has(id)) return;   // two titles with one name and year: keep the better known
    seen.add(id);
    // Hand-picked titles keep their own details and take the current apps.
    if (mine) Object.assign(mine, { tmdbId:full.tmdb, imdbId:full.imdbId, imdbScore:full.imdbScore, rtScore:full.rtScore, providers:full.providers, checked:part.updated, len:full.len, poster:mine.poster || full.poster });
    else DEMO.push(full);
  });
  add(data);
  // The hand-picked apps were noted for India, so elsewhere they are not shown unless confirmed.
  if (region !== "IN") DEMO.forEach(m => { if (!m.tmdb && !m.checked) m.providers = []; });
  const since = new Date(Date.now() - 90 * 864e5).toISOString().slice(0,10);
  daily = { updated:data.updated, new:DEMO.filter(m => m.date >= since && m.poster).sort((x,y) => y.votes - x.votes).slice(0,20) };
  // The less known titles follow once the app is usable. Without them it still works.
  if (data.more) setTimeout(() => fetch(data.more, { cache:"no-cache" })
    .then(r => r.ok && r.json()).then(part => part && add(part)).catch(() => {}), 2500);
}