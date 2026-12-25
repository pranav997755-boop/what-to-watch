// Demo-mode posters and title details from Wikipedia and Wikidata.
// Posters are copyrighted images that Wikipedia uses under fair use: fine for a private
// preview, not licensed for a public app. With a TMDB key the app uses TMDB instead.
const WIKI_TITLES = {
  "Stree":"Stree (2018 film)", "Dangal":"Dangal (2016 film)", "Drishyam 2":"Drishyam 2 (2021 film)",
  "Vikram":"Vikram (2022 film)", "96":"96 (film)", "Maharaja":"Maharaja (2024 film)",
  "Jersey":"Jersey (2019 film)", "KGF: Chapter 1":"K.G.F: Chapter 1", "Kantara":"Kantara (film)",
  "Court":"Court (2014 film)", "Interstellar":"Interstellar (film)", "Coco":"Coco (2017 film)",
  "Parasite":"Parasite (2019 film)"
};
const wikiTitle = m => m.wiki || WIKI_TITLES[m.title] || m.title;

async function getJSON(base, params) {
  const url = new URL(base);
  Object.entries(params).forEach(([k,v]) => url.searchParams.set(k, v));
  const res = await fetch(url, { signal:AbortSignal.timeout(12000) });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}
const wikiQuery = params => getJSON("https://en.wikipedia.org/w/api.php", { action:"query", format:"json", origin:"*", redirects:1, ...params });

// Follow Wikipedia's title clean-ups and redirects to the final page.
function pageFor(query, title) {
  const moved = new Map([...(query.normalized || []), ...(query.redirects || [])].map(r => [r.from, r.to]));
  for (let hop = 0; hop < 3 && moved.has(title); hop++) title = moved.get(title);
  return Object.values(query.pages).find(p => p.title === title);
}

async function loadPosters() {
  const own = DEMO.filter(m => !m.tmdb);               // catalogue titles come with posters
  for (let i = 0; i < own.length; i += 50) {           // the API takes 50 titles at a time
    const batch = own.slice(i, i + 50);
    const { query } = await wikiQuery({ prop:"pageimages", piprop:"thumbnail", pithumbsize:500, pilicense:"any", pilimit:50, titles:batch.map(wikiTitle).join("|") });
    batch.forEach(m => { const src = pageFor(query, wikiTitle(m))?.thumbnail?.source; if (src) m.poster = src; });
  }
}

// The IMDb and Rotten Tomatoes page ids for one title, from Wikidata. Matched by TMDB id, never by name.
async function siteIds(m) {
  const known = /^tt\d+$/.test(m.imdbId) ? m.imdbId : "";
  const tmdbId = Number(m.tmdb || m.tmdbId);
  if (!tmdbId) return { imdb:known };
  const sparql = `SELECT ?imdb ?rt WHERE { ?item wdt:${m.type === "series" ? "P4983" : "P4947"} "${tmdbId}". OPTIONAL { ?item wdt:P345 ?imdb } OPTIONAL { ?item wdt:P1258 ?rt } } LIMIT 1`;
  const row = (await getJSON("https://query.wikidata.org/sparql", { format:"json", query:sparql })).results.bindings[0];
  return {
    imdb:known || (/^tt\d+$/.test(row?.imdb?.value) ? row.imdb.value : ""),
    rt:/^(m|tv)\/[\w\-\/]+$/.test(row?.rt?.value) ? row.rt.value : ""
  };
}

// Director, cast, music, writers, awards and a longer synopsis for one title.
async function wikiDetails(m) {
  const { query } = await wikiQuery({ prop:"extracts|pageprops", exintro:1, explaintext:1, titles:wikiTitle(m) });
  const page = pageFor(query, wikiTitle(m));
  if (!page?.extract) return {};
  const out = { about:page.extract.trim(), wikiUrl:`https://en.wikipedia.org/?curid=${page.pageid}` };
  const id = page.pageprops?.wikibase_item;
  if (!/^Q\d+$/.test(id || "")) return out;
  const fields = { P57:"Director", P170:"Creator", P58:"Writers", P161:"Cast", P86:"Music", P166:"Awards" };
  const sparql = `SELECT ?p ?vLabel WHERE { VALUES ?p { ${Object.keys(fields).map(p => "wdt:" + p).join(" ")} } wd:${id} ?p ?v. SERVICE wikibase:label { bd:serviceParam wikibase:language "en". } }`;
  try {
    const data = await getJSON("https://query.wikidata.org/sparql", { format:"json", query:sparql });
    const facts = {};
    data.results.bindings.forEach(b => (facts[fields[b.p.value.split("/").pop()]] ||= []).push(b.vLabel.value));
    out.facts = Object.fromEntries(Object.entries(facts).map(([k,v]) => [k, v.slice(0, k === "Cast" ? 8 : 4).join(", ")]));
  } catch { /* the synopsis alone is still useful */ }
  return out;
}
