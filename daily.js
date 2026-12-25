// Adds the full streaming catalogue (catalogue.json, written daily by update.py), if there is one.
let daily = null;

function fromCatalogue(t, updated) {
  const gem = t.rating >= 7 && t.votes >= 20 && t.votes <= 400;
  return {
    tmdb:t.id, title:t.title, year:+t.date.slice(0,4), date:t.date, lang:t.lang, type:t.series ? "series" : "movie",
    genres:t.genres, providers:t.apps.filter(p => PLATFORMS[p]), rating:t.rating, votes:t.votes,
    poster:t.poster && `https://image.tmdb.org/t/p/w342${t.poster}`, overview:t.story,
    runtime:0, len:t.length, kid:t.age === 2, teen:t.age > 0, gem, hit:t.votes >= 300, sources:[], checked:updated
  };
}

async function loadDaily() {
  const res = await fetch("catalogue.json", { cache:"no-cache" });
  if (!res.ok) return;   // no fetch has run yet
  const data = await res.json();
  const key = m => `${m.type}|${m.title.toLowerCase()}|${m.year}`;
  const ours = new Map(DEMO.map(m => [key(m), m]));
  const seen = new Set();
  data.titles.forEach(t => {
    const full = fromCatalogue(t, data.updated), id = key(full), mine = ours.get(id);
    if (seen.has(id)) return;   // two titles with one name and year: keep the better known
    seen.add(id);
    // Hand-picked titles keep their own details and take the current apps.
    if (mine) Object.assign(mine, { providers:full.providers, checked:data.updated, len:full.len, poster:mine.poster || full.poster });
    else DEMO.push(full);
  });
  const since = new Date(Date.now() - 90 * 864e5).toISOString().slice(0,10);
  daily = { updated:data.updated, new:DEMO.filter(m => m.date >= since && m.poster).sort((x,y) => y.votes - x.votes).slice(0,20) };
}
