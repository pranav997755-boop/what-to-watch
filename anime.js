// Anime from AniList's public API. No key is needed. It is free for non-commercial use;
// a paid product needs AniList's permission.

// AniList has no age certificates, so under-18s only see this hand-picked list,
// chosen by MyAnimeList id. It is our own judgement, not an official rating.
const ANIME_KIDS = [523,199,512,2890,431,513,7711];
const ANIME_TEENS = [...ANIME_KIDS,12355,32281,28851,20583,31964,5114,11061,52991,33352,21];

const ANIME_QUERY = `query($page:Int,$perPage:Int,$sort:[MediaSort],$search:String,$genre:String,$formats:[MediaFormat],$ids:[Int],$after:FuzzyDateInt,$before:FuzzyDateInt,$score:Int,$popularity:Int){
  Page(page:$page,perPage:$perPage){ pageInfo{ hasNextPage }
    media(type:ANIME,isAdult:false,genre_not_in:["Ecchi","Hentai"],sort:$sort,search:$search,genre:$genre,format_in:$formats,idMal_in:$ids,startDate_greater:$after,startDate_lesser:$before,averageScore_greater:$score,popularity_lesser:$popularity){
      title{english romaji} coverImage{large extraLarge} startDate{year} format averageScore genres description(asHtml:false)
      episodes duration siteUrl trailer{id site} studios(isMain:true){nodes{name}} } } }`;

async function anilist(variables) {
  const res = await fetch("https://graphql.anilist.co", {
    method:"POST", headers:{ "Content-Type":"application/json" }, signal:AbortSignal.timeout(12000),
    body:JSON.stringify({ query:ANIME_QUERY, variables:{ page:1, perPage:24, sort:["POPULARITY_DESC"], ...variables } })
  });
  if (!res.ok) throw new Error(`Anime list error ${res.status}`);
  return (await res.json()).data.Page;
}

function toTitle(a) {
  const film = a.format === "MOVIE";
  return {
    anime:true, title:a.title.english || a.title.romaji, year:a.startDate?.year || "", lang:"ja",
    type:film ? "movie" : "series", runtime:0, rating:a.averageScore ? a.averageScore / 10 : 0,
    genres:a.genres || [], providers:[], sources:[],
    poster:a.coverImage?.extraLarge || a.coverImage?.large,
    overview:(a.description || "").replace(/<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, "").replace(/\n{3,}/g, "\n\n").trim(),
    url:a.siteUrl,
    trailer:a.trailer?.site === "youtube" ? `https://www.youtube.com/watch?v=${encodeURIComponent(a.trailer.id)}` : "",
    facts:{ Episodes:film ? "" : a.episodes, Duration:a.duration ? `${a.duration} min` : "", Studio:(a.studios?.nodes || []).map(s => s.name).join(", "), "Original title":a.title.romaji }
  };
}

async function animeSearch(a) {
  const limit = ageLimit(a), seen = new Set(a.exclude || []), picks = [], dropped = [];
  const wanted = wantedGenres(a).filter(g => !["Crime","Family","Animation"].includes(g));
  const base = {
    ids:limit < 13 ? ANIME_KIDS : limit < 18 ? ANIME_TEENS : undefined,
    genre:wanted[0], sort:[a.fame === "gems" ? "SCORE_DESC" : "POPULARITY_DESC"],
    popularity:a.fame === "gems" ? 100000 : undefined,
    after:a.era === "new" ? 20201231 : a.era === "modern" ? 20091231 : undefined,
    before:a.era === "modern" ? 20210000 : a.era === "classic" ? 20100000 : undefined,
    score:a.rating ? a.rating * 10 - 1 : a.fame === "gems" ? 74 : undefined
  };
  // Exact matches first, then fewer filters. The age list is never dropped.
  const rounds = [base, { ...base, after:undefined, before:undefined, score:undefined, popularity:undefined }, { ids:base.ids, genre:base.genre }];
  for (const [round, filters] of rounds.entries()) {
    for (let page = 1; page <= 4 && picks.length < PICKS; page++) {
      const data = await anilist({ ...filters, page });
      for (const item of data.media) {
        const m = toTitle(item), id = `${m.title}|${m.year}`;
        if (picks.length >= PICKS || seen.has(id) || (a.who === "family" && m.genres.includes("Horror"))) continue;
        seen.add(id);
        picks.push(round ? { ...m, close:true } : m);
      }
      if (!data.pageInfo.hasNextPage) break;
    }
    if (picks.length >= PICKS) break;
  }
  if (picks.some(m => m.close)) dropped.push("some of your other filters");
  // AniList has no such category, so say so rather than pretend it was applied.
  if (["Crime","Family","Animation"].includes(a.genre)) dropped.push(`${a.genre} (the anime list has no such genre)`);
  return { picks, dropped, live:false };
}

/* ---------- The full collection: search, filter and load more ---------- */
const ANIME_TABS = [
  ["Popular", {}], ["Top rated", { sort:["SCORE_DESC"] }], ["Films", { formats:["MOVIE"] }],
  ["Series", { formats:["TV","ONA"] }], ["Trending", { sort:["TRENDING_DESC"] }],
  ...["Action","Romance","Comedy","Fantasy","Mystery","Sci-Fi","Horror"].map(g => [g, { genre:g }])
];

function animeCollection() {
  run++;
  setTab("Home");
  let chosen = ANIME_TABS[0][1], text = "", page = 1, request = 0, shownCount = 0;
  const grid = el("div", { class:"grid" }), status = el("p", { class:"why" });
  const more = el("button", { class:"ghost wide", onclick:() => { page++; load(); } }, "Load more");

  async function load() {
    const mine = ++request;
    if (page === 1) { shownCount = 0; grid.replaceChildren(); }
    status.textContent = "Loading…";
    more.hidden = true;
    try {
      const ids = profileAge() < 13 ? ANIME_KIDS : profileAge() < 18 ? ANIME_TEENS : undefined;
      const data = await anilist({ ...chosen, ids, search:text || undefined, page });
      if (mine !== request) return;
      for (const item of data.media) {
        const m = toTitle(item);
        shownCount++;
        grid.append(card(m, () => detail({ picks:[m], live:false, dropped:[], browse:true, from:animeBack }, 0)));
      }
      status.textContent = shownCount ? `Showing ${shownCount} titles. Data from AniList.` : "Nothing found.";
      more.hidden = !data.pageInfo.hasNextPage;
    } catch {
      if (mine !== request) return;
      status.textContent = "The anime list could not be loaded just now.";
      if (page > 1) page--;
      more.hidden = false;
    }
  }

  const chips = el("div", { class:"chips" }, ANIME_TABS.map(([name, filters], i) =>
    el("button", { class:"ghost", "aria-pressed":String(i === 0), onclick:e => {
      Sound.select(); chosen = filters; page = 1;
      chips.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", String(b === e.currentTarget)));
      load();
    } }, name)));
  const box = el("form", { class:"search", onsubmit:e => { e.preventDefault(); text = box.querySelector("input").value.trim(); page = 1; load(); } },
    el("input", { type:"search", placeholder:"Search any anime", "aria-label":"Search any anime" }));

  const screen = el("section", { class:"screen" }, el("h3", {}, "Anime collection"), box, chips, grid, status, more);
  // Coming back from a title returns to the same list.
  const animeBack = () => { run++; show(screen); };
  show(screen);
  load();
}
