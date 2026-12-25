const PLATFORMS = {
  netflix:   { name:"Netflix",     match:/^netflix/i,           url:t=>`https://www.netflix.com/search?q=${t}` },
  prime:     { name:"Prime Video", match:/^amazon prime video/i, url:t=>`https://www.primevideo.com/search?phrase=${t}` },
  jiohotstar:{ name:"JioHotstar",  match:/hotstar/i,            url:t=>`https://www.hotstar.com/in/explore?search_query=${t}` },
  sonyliv:   { name:"SonyLIV",     match:/sony ?liv/i,          url:()=>"https://www.sonyliv.com/" },
  zee5:      { name:"ZEE5",        match:/zee5/i,               url:()=>"https://www.zee5.com/search" },
  aha:       { name:"aha",         match:/^aha/i,               url:()=>"https://www.aha.video/" },
  sunnxt:    { name:"Sun NXT",     match:/sun ?nxt/i,           url:()=>"https://www.sunnxt.com/" },
  // Apps used in other countries. These appear through the daily catalogue.
  appletv:    { name:"Apple TV+",   match:/^apple tv(\+| plus)?$/i, url:t=>`https://tv.apple.com/search?term=${t}` },
  disney:     { name:"Disney+",     match:/^disney ?(\+|plus)$/i,   url:()=>"https://www.disneyplus.com/" },
  max:        { name:"Max",         match:/^(hbo )?max$/i,          url:()=>"https://www.max.com/" },
  hulu:       { name:"Hulu",        match:/^hulu/i,                 url:t=>`https://www.hulu.com/search?q=${t}` },
  paramount:  { name:"Paramount+",  match:/^paramount ?(\+|plus)/i, url:()=>"https://www.paramountplus.com/" },
  peacock:    { name:"Peacock",     match:/^peacock/i,              url:()=>"https://www.peacocktv.com/" },
  crunchyroll:{ name:"Crunchyroll", match:/^crunchyroll/i,          url:t=>`https://www.crunchyroll.com/search?q=${t}` },
  mubi:       { name:"MUBI",        match:/^mubi$/i,                url:()=>"https://mubi.com/" },
  lionsgate:  { name:"Lionsgate Play", match:/^lionsgate ?play/i,   url:()=>"https://www.lionsgateplay.com/" },
  discovery:  { name:"discovery+",  match:/^discovery ?(\+|plus)/i, url:()=>"https://www.discoveryplus.com/" },
  hoichoi:    { name:"hoichoi",     match:/^hoichoi/i,              url:()=>"https://www.hoichoi.tv/" },
  viu:        { name:"Viu",         match:/^viu$/i,                 url:()=>"https://www.viu.com/" },
  vidio:      { name:"Vidio",       match:/^vidio/i,                url:()=>"https://www.vidio.com/" },
  unext:      { name:"U-NEXT",      match:/^u-?next/i,              url:()=>"https://video.unext.jp/" },
  wavve:      { name:"wavve",       match:/^wavve/i,                url:()=>"https://www.wavve.com/" },
  tving:      { name:"TVING",       match:/^tving/i,                url:()=>"https://www.tving.com/" },
  watcha:     { name:"Watcha",      match:/^watcha/i,               url:()=>"https://watcha.com/" },
  shahid:     { name:"Shahid",      match:/^shahid/i,               url:()=>"https://shahid.mbc.net/" },
  stan:       { name:"Stan",        match:/^stan$/i,                url:()=>"https://www.stan.com.au/" },
  crave:      { name:"Crave",       match:/^crave/i,                url:()=>"https://www.crave.ca/" },
  iplayer:    { name:"BBC iPlayer", match:/^bbc iplayer/i,          url:()=>"https://www.bbc.co.uk/iplayer" },
  itvx:       { name:"ITVX",        match:/^itvx/i,                 url:()=>"https://www.itv.com/" }
};
// The catalogue follows the country chosen at sign-up.
const REGION_CODES = { India:"IN", Australia:"AU", Bangladesh:"BD", Canada:"CA", Germany:"DE", Indonesia:"ID", Japan:"JP", Nepal:"NP", "Saudi Arabia":"SA", Singapore:"SG", "South Korea":"KR", "Sri Lanka":"LK", "United Arab Emirates":"AE", "United Kingdom":"GB", "United States":"US", Other:"US" };
// World languages are listed first, Indian languages below them.
const WORLD_LANGS = { en:"English", ko:"Korean", ja:"Japanese", id:"Indonesian", zh:"Chinese", th:"Thai", es:"Spanish", fr:"French", de:"German", it:"Italian", pt:"Portuguese", tr:"Turkish", fa:"Persian", ar:"Arabic" };
const INDIAN_LANGS = { hi:"Hindi", ta:"Tamil", te:"Telugu", ml:"Malayalam", kn:"Kannada", mr:"Marathi", bn:"Bengali", pa:"Punjabi", gu:"Gujarati", as:"Assamese" };
const LANGS = { ...WORLD_LANGS, ...INDIAN_LANGS };
const GENRE_IDS = {
  movie:{ Action:28, Adventure:12, Animation:16, Comedy:35, Crime:80, Drama:18, Family:10751, Fantasy:14, Horror:27, Mystery:9648, Romance:10749, "Sci-Fi":878, Thriller:53 },
  // TMDB has fewer genres for series, so the nearest one stands in.
  series:{ Action:10759, Adventure:10759, Animation:16, Comedy:35, Crime:80, Drama:18, Family:10751, Fantasy:10765, Horror:9648, Mystery:9648, Romance:18, "Sci-Fi":10765, Thriller:80 }
};
// Each mood lists the genres that fit it. The genre question offers only these.
const MOODS = {
  happy:["Comedy","Adventure","Romance","Music"], sad:["Comedy","Family","Romance"], emotional:["Drama","Family","Romance"],
  cry:["Drama","Romance"], irritated:["Comedy","Animation"], frustrated:["Action","Thriller","Crime"],
  stressed:["Comedy","Animation","Family"], bored:["Thriller","Mystery","Action","Adventure"], lonely:["Comedy","Family","Romance"],
  romantic:["Romance","Comedy"], excited:["Action","Adventure","Sci-Fi","Fantasy"], scared:["Horror"],
  curious:["Documentary","Mystery","Sci-Fi","History"], motivated:["Drama","Documentary","History"],
  nostalgic:["Family","Comedy","Romance"], escape:["Fantasy","Animation","Adventure","Sci-Fi"]
};

// Filters relaxed in this order when nothing matches. Genre, mood, language, audience and format are never relaxed.
const RELAX = [["era","release period"],["time","length"],["rating","minimum rating"],["platforms","your platforms"],["fame","hits or hidden gems"],["floor","how well known they are"]];

const wantedGenres = a => a.genre !== "any" ? [a.genre] : (MOODS[a.mood] || []);
const inEra = (year, era) => era === "new" ? year >= 2021 : era === "modern" ? year >= 2010 && year <= 2020 : era === "classic" ? year < 2010 : true;
const inTime = (m, time) => {
  if (time !== "short" && time !== "medium") return true;
  if (m.len) return m.len <= (time === "short" ? 1 : 2);   // length group from the catalogue
  return !m.runtime || m.runtime <= (time === "short" ? 125 : 160);
};
// Ranking: rating, plus how many publications and YouTube channels recommend the title.
// Catalogue scores are pulled towards average when few people voted.
const baseScore = m => !m.tmdb ? m.rating || 7.3 : m.rating ? (m.rating * m.votes + 6.5 * 150) / (m.votes + 150) : 5.5;
const score = (m, yt) => baseScore(m) + Math.min(m.sources?.length || 0, 4) * .5 + Math.min(youtubeMentions(m, yt), 4) * .3;
const shuffleRank = (list, yt, extra = () => 0) => list.map(m => ({ m, s:score(m, yt) + extra(m) + Math.random() })).sort((x,y) => y.s - x.s).map(x => x.m);

// Stand-ins so picks still work if youtube.js fails to load. That file replaces them.
function youtubeKey() { return ""; }
async function youtubeBuzz() { return []; }
function youtubeMentions() { return 0; }

const PICKS = 6;

// Exact matches come first. If there are fewer than six, filters are relaxed one at a
// time and the extra titles are marked as close matches.
async function withRelaxing(answers, search) {
  const a = { ...answers }, dropped = [], picks = [], seen = new Set(), loosened = [];
  for (let i = 0; ; i++) {
    let added = false;
    for (const m of await search(a)) {
      const id = `${m.title}|${m.year}`;
      if (picks.length >= PICKS || seen.has(id)) continue;
      seen.add(id);
      picks.push(loosened.length ? { ...m, close:true } : m);
      added = true;
    }
    if (added) dropped.splice(0, dropped.length, ...loosened);
    if (picks.length >= PICKS || i >= RELAX.length) return { picks, dropped };
    const [key, label] = RELAX[i];
    const before = JSON.stringify(a);
    a[key] = key === "platforms" ? [] : key === "rating" ? 0 : "any";
    if (JSON.stringify(a) !== before) loosened.push(label);
  }
}

// Age rules are never relaxed. The youngest likely viewer sets the limit.
const ageLimit = a => a.who === "kids" ? 10 : a.who === "family" ? Math.min(a.age || 15, 15) : a.age || 15;
// Our own cautious estimate for the demo list, not official certificates.
const TEEN_OK = ["3 Idiots","Zindagi Na Milegi Dobara","Stree","Jab We Met","Kumbalangi Nights","Manjummel Boys","Premalu","96","Soorarai Pottru","Jersey","Sita Ramam","Inception","Interstellar","The Dark Knight","Kadaisi Vivasayi","The Man from Earth","Panchayat","Rocket Boys","Kota Factory"];
const ageOk = (m, limit) => limit >= 18 || m.kid || (limit >= 13 && (m.teen || (!m.tmdb && TEEN_OK.includes(m.title))));
// A gentle nudge by age. It only changes the order, never what is allowed.
const ageBoost = (year, age) => age === 22 && year >= 2018 ? .4 : age === 50 && year < 2010 ? .5 : 0;

// Made for children: cartoons, kids' shows and light family fare. A family drama is not counted.
const forChildren = m => m.genres.includes("Kids") || m.genres.includes("Animation") ||
  (m.genres.includes("Family") && !m.genres.some(g => ["Drama","Romance","Action","Crime","Thriller"].includes(g)));
// Grown-ups watching without children see those only if they ask for that genre.
const grownUps = a => ageLimit(a) >= 18 && a.who !== "family" && a.who !== "kids" && !["Family","Animation"].includes(a.genre);
// Catalogue titles need enough votes and a fair score before they are suggested.
const wellEnough = (m, a) => !m.tmdb || a.floor === "any" || (m.votes >= (a.fame === "gems" ? 20 : 100) && m.rating >= 6);

function demoSearch(a) {
  const genres = wantedGenres(a);
  // A closer mood match and a nudge by age raise a title, without outranking a much better one.
  const fit = m => m.genres.filter(g => (MOODS[a.mood]||[]).includes(g)).length * .5 + ageBoost(m.year, a.age);
  return shuffleRank(DEMO.filter(m =>
    !a.exclude?.includes(`${m.title}|${m.year}`) &&
    (!a.format || a.format === "any" || m.type === a.format) &&
    !(m.tmdb && grownUps(a) && forChildren(m)) && wellEnough(m, a) &&
    (a.fame !== "gems" || m.gem) && (a.fame !== "hits" || (m.hit ?? !m.gem)) &&
    (!a.langs.length || a.langs.includes(m.lang)) &&
    (!genres.length || m.genres.some(g => genres.includes(g))) &&
    ageOk(m, ageLimit(a)) &&
    (a.who !== "family" || !m.genres.includes("Horror")) &&
    inEra(m.year, a.era) && inTime(m, a.time) &&
    m.rating >= a.rating &&
    (!a.platforms.length || m.providers.some(p => a.platforms.includes(p)))
  ), a.yt, fit).slice(0, 10);
}

/* ---------- Live data: TMDB + OMDb ---------- */
const keys = () => ({ tmdb:(localStorage.getItem("tmdbKey")||"").trim(), omdb:(localStorage.getItem("omdbKey")||"").trim() });
const IMG = "https://image.tmdb.org/t/p/";

async function tmdb(path, params = {}) {
  const key = keys().tmdb, url = new URL("https://api.themoviedb.org/3" + path), opts = { signal:AbortSignal.timeout(10000) };
  Object.entries(params).forEach(([k,v]) => v !== undefined && url.searchParams.set(k, v));
  if (key.length > 40) opts.headers = { Authorization:`Bearer ${key}` };   // v4 read token
  else url.searchParams.set("api_key", key);                              // v3 key
  const res = await fetch(url, opts);
  if (!res.ok) throw new Error(res.status === 401 ? "TMDB rejected the key." : `TMDB error ${res.status}.`);
  return res.json();
}

let providerCache;
async function providerIds() {
  if (!providerCache) {
    const { results } = await tmdb("/watch/providers/movie", { watch_region:"IN" });
    providerCache = {};
    for (const [key, p] of Object.entries(PLATFORMS))
      providerCache[key] = results.filter(r => p.match.test(r.provider_name)).map(r => r.provider_id);
  }
  return providerCache;
}

// OMDb carries IMDb, Rotten Tomatoes and Metacritic scores together.
async function omdb(imdbId) {
  const key = keys().omdb;
  if (!key || !imdbId) return {};
  try {
    const url = new URL("https://www.omdbapi.com/");
    url.searchParams.set("apikey", key);
    url.searchParams.set("i", imdbId);
    const data = await (await fetch(url, { signal:AbortSignal.timeout(8000) })).json();
    return data.Response === "True" ? data : {};
  } catch { return {}; }
}

// US and Indian certificates that are safe for each age limit.
const SAFE = { 10:["U","G","TV-Y","TV-Y7","TV-G","TV-PG","PG"], 15:["U","G","PG","PG-13","UA","UA 7+","UA 13+","TV-Y","TV-Y7","TV-G","TV-PG","TV-14"] };

async function liveDetails(kind, id, ids) {
  const tv = kind === "series";
  const d = await tmdb(`/${tv ? "tv" : "movie"}/${id}`, {
    append_to_response:`external_ids,watch/providers,recommendations,reviews,${tv ? "aggregate_credits,content_ratings" : "credits,release_dates"}`
  });
  const region = d["watch/providers"]?.results?.IN || {};
  const offered = list => (list || []).map(o => o.provider_name).join(", ");
  const streaming = [...(region.flatrate||[]), ...(region.free||[]), ...(region.ads||[])];
  const imdbId = d.external_ids?.imdb_id;
  const o = await omdb(imdbId);

  const credits = d.credits || d.aggregate_credits || {};
  const crew = (...jobs) => [...new Set((credits.crew || []).filter(c => jobs.includes(c.job) || c.jobs?.some(j => jobs.includes(j.job))).map(c => c.name))].slice(0,4).join(", ");
  const certificate = tv
    ? (d.content_ratings?.results || []).find(r => r.iso_3166_1 === "IN")?.rating || (d.content_ratings?.results || []).find(r => r.iso_3166_1 === "US")?.rating
    : (d.release_dates?.results || []).find(r => r.iso_3166_1 === "IN")?.release_dates.find(r => r.certification)?.certification;
  const known = v => v && v !== "N/A" ? v : "";
  const imdb = parseFloat(o.imdbRating) || null;
  const title = d.title || d.name;

  return {
    id, type:kind, title, lang:d.original_language,
    year:+(d.release_date || d.first_air_date || "").slice(0,4), runtime:tv ? 0 : d.runtime,
    rating:imdb ?? Math.round(d.vote_average * 10) / 10, source:imdb ? "IMDb" : "TMDB",
    scores:[
      imdb && ["IMDb", `${imdb}/10`, known(o.imdbVotes) && `${o.imdbVotes} votes`],
      ...(o.Ratings || []).filter(r => r.Source !== "Internet Movie Database").map(r => [r.Source, r.Value]),
      d.vote_count && ["TMDB", `${d.vote_average.toFixed(1)}/10`, `${d.vote_count.toLocaleString("en-IN")} votes`]
    ].filter(Boolean),
    genres:d.genres.map(g => g.name === "Science Fiction" ? "Sci-Fi" : g.name),
    providers:Object.keys(PLATFORMS).filter(p => streaming.some(s => ids[p].includes(s.provider_id))),
    imdbId, certificate, watchLink:region.link, about:d.overview, overview:d.tagline || "",
    facts:{
      [tv ? "Creator" : "Director"]: tv ? (d.created_by || []).map(c => c.name).join(", ") : crew("Director"),
      Writers:crew("Screenplay","Writer","Story"),
      Cast:(credits.cast || []).slice(0,8).map(c => c.name).join(", "),
      Music:crew("Original Music Composer","Music"),
      Seasons:tv ? `${d.number_of_seasons} seasons, ${d.number_of_episodes} episodes` : "",
      Status:tv ? d.status : "",
      Awards:known(o.Awards), "Box office":known(o.BoxOffice),
      Country:(d.production_countries || []).map(c => c.name).join(", "),
      Studio:(d.production_companies || []).slice(0,3).map(c => c.name).join(", "),
      "Stream in India":offered(streaming), Rent:offered(region.rent), Buy:offered(region.buy)
    },
    reviews:(d.reviews?.results || []).slice(0,3).map(r => ({ author:r.author, text:r.content.slice(0,320), url:r.url })),
    similar:(d.recommendations?.results || []).slice(0,12).map(r => ({
      id:r.id, type:kind, title:r.title || r.name, lang:r.original_language, rating:Math.round(r.vote_average * 10) / 10,
      year:+(r.release_date || r.first_air_date || "").slice(0,4), poster:r.poster_path && `${IMG}w342${r.poster_path}`, partial:true
    })),
    poster:d.poster_path && `${IMG}w500${d.poster_path}`,
    backdrop:d.backdrop_path && `${IMG}w1280${d.backdrop_path}`
  };
}

async function liveSearch(a) {
  const ids = await providerIds();
  const chosen = a.platforms.length ? a.platforms : Object.keys(PLATFORMS);
  const providers = chosen.flatMap(p => ids[p]);
  if (a.platforms.length && !providers.length) return [];
  const limit = ageLimit(a);
  const today = new Date().toISOString().slice(0,10);
  const from = a.era === "new" ? "2021-01-01" : a.era === "modern" ? "2010-01-01" : undefined;
  const to = a.era === "modern" ? "2020-12-31" : a.era === "classic" ? "2009-12-31" : today;
  const kinds = !a.format || a.format === "any" ? ["movie","series"] : [a.format];
  const langs = a.langs.length ? a.langs : [undefined];   // TMDB takes one language per request

  const pages = await Promise.all(kinds.flatMap(kind => langs.map(async lang => {
    const tv = kind === "series", date = tv ? "first_air_date" : "primary_release_date";
    const genres = wantedGenres(a).map(g => GENRE_IDS[kind][g]);
    const gems = a.fame === "gems";
    const data = await tmdb(`/discover/${tv ? "tv" : "movie"}`, {
      watch_region:"IN", include_adult:false, sort_by:gems ? "vote_average.desc" : "popularity.desc",
      with_watch_monetization_types:"flatrate|free|ads",
      with_watch_providers:a.platforms.length ? providers.join("|") : undefined,
      with_genres:genres.length ? genres.join("|") : undefined,
      without_genres:limit < 13 ? "27,80,53" : a.who === "family" ? "27" : undefined,
      certification_country:!tv && limit < 18 ? "IN" : undefined,
      certification:tv ? undefined : limit < 13 ? "U" : limit < 18 ? "U|UA|UA 7+|UA 13+" : undefined,
      [`${date}.gte`]:from, [`${date}.lte`]:to,
      "with_runtime.lte":!tv && a.time === "short" ? 125 : !tv && a.time === "medium" ? 160 : undefined,
      "with_runtime.gte":tv ? undefined : 60,
      "vote_count.gte":gems ? 20 : a.fame === "hits" ? 150 : 30,
      "vote_count.lte":gems ? 400 : undefined,
      "vote_average.gte":gems ? 7 : undefined,
      with_original_language:lang
    });
    return data.results.map(r => ({ id:r.id, kind, rating:r.vote_average }));
  })));

  const candidates = shuffleRank(pages.flat()).slice(0, 20);
  const detailed = await Promise.all(candidates.map(c => liveDetails(c.kind, c.id, ids)));
  return detailed
    .filter(m => !a.exclude?.includes(`${m.title}|${m.year}`))
    // Series have no certificate filter at TMDB, so under-18s only get rated, safe ones.
    .filter(m => m.type !== "series" || limit >= 18 || SAFE[limit < 13 ? 10 : 15].includes(m.certificate))
    .filter(m => m.rating >= a.rating)
    .map(m => ({ ...m, sources:DEMO.find(d => d.title === m.title && d.year === m.year)?.sources || [] }))
    .sort((x,y) => score(y, a.yt) + ageBoost(y.year, a.age) - score(x, a.yt) - ageBoost(x.year, a.age))
    .slice(0, 10);
}

// Auto-pick the app: the user's own subscription first.
const bestPlatform = (movie, owned) => movie.providers.find(p => owned.includes(p)) || movie.providers[0];

async function recommend(quiz) {
  if (quiz.format === "anime") return animeSearch(quiz).catch(() => ({ picks:[], dropped:[], live:false, error:"The anime list could not be loaded just now. Please try again." }));
  // What YouTube creators are recommending for this language and mood (needs a key).
  const answers = { ...quiz, yt:await youtubeBuzz(quiz).catch(() => []) };
  if (keys().tmdb) {
    try { return { ...(await withRelaxing(answers, liveSearch)), live:true, yt:answers.yt }; }
    catch (e) {
      const why = e.message.startsWith("TMDB") ? e.message : "Could not reach TMDB (some Indian networks block it).";
      return { ...(await withRelaxing(answers, async a => demoSearch(a))), live:false, yt:answers.yt, error:`${why} Showing demo picks.` };
    }
  }
  return { ...(await withRelaxing(answers, async a => demoSearch(a))), live:false, yt:answers.yt };
}
