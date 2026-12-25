const NATIVE = { en:"", ko:"한국어", ja:"日本語", id:"Bahasa Indonesia", zh:"中文", th:"ไทย", es:"Español", fr:"Français", de:"Deutsch", it:"Italiano", pt:"Português", tr:"Türkçe", fa:"فارسی", ar:"العربية", hi:"हिन्दी", ta:"தமிழ்", te:"తెలుగు", ml:"മലയാളം", kn:"ಕನ್ನಡ", mr:"मराठी", bn:"বাংলা", pa:"ਪੰਜਾਬੀ", gu:"ગુજરાતી", as:"অসমীয়া" };
const AGES = { 10:"under 13", 15:"13 to 17", 22:"18 to 25", 30:"26 to 40", 50:"40 plus" };
const MOOD_NAMES = { happy:"Happy", sad:"Sad", emotional:"Emotional", cry:"Make me cry", irritated:"Irritated", frustrated:"Frustrated", stressed:"Stressed or tired", bored:"Bored", lonely:"Lonely", romantic:"Romantic", excited:"Excited", scared:"Spooky", curious:"Curious", motivated:"Need motivation", nostalgic:"Nostalgic", escape:"Want to escape" };
const MOOD_HINTS = { happy:"Keep the good mood going", sad:"Something to cheer you up", emotional:"Stories with heart", cry:"Let it all out", irritated:"Laugh it off", frustrated:"Blow off some steam", stressed:"Easy, nothing heavy", bored:"Something gripping", lonely:"Warm company", romantic:"Love stories", excited:"Big and fast", scared:"Lights off", curious:"Learn or puzzle it out", motivated:"Stories that push you", nostalgic:"Comfort favourites", escape:"Another world" };
const ALL_GENRES = ["Action","Adventure","Animation","Comedy","Crime","Documentary","Drama","Family","Fantasy","History","Horror","Music","Mystery","Romance","Sci-Fi","Thriller"];
const QUESTIONS = [
  { key:"age", skip:() => !!getProfile(), title:"How old are you?", hint:"So every pick suits you. We don't save this.",
    options:[[10,"Under 13","Family-safe only"],[15,"13 – 17","Teen-friendly"],[22,"18 – 25",""],[30,"26 – 40",""],[50,"40+",""]] },
  { key:"format", title:"Movie, series or anime?", hint:"",
    options:[["movie","Movie","One sitting"],["series","Series","Something to binge"],["anime","Anime","Films and series"],["any","Either",""]] },
  { key:"fame", title:"Crowd favourite or undiscovered?", hint:"",
    options:[["hits","The big hits","Loved and widely watched"],["gems","Hidden gems","Great but not much known"],["any","Both",""]] },
  { key:"langs", title:"Which language tonight?", hint:"Pick one or more.", multi:true, skip:a => a.format === "anime",
    get options() { return orderedLangs().map(v => [v, LANGS[v], NATIVE[v]]); } },
  { key:"mood", title:"How are you feeling?", hint:"",
    options:[...Object.entries(MOOD_NAMES).map(([v,l]) => [v, l, MOOD_HINTS[v]]), ["any","Open to anything",""]] },
  { key:"genre", title:"Any genre in mind?",
    get hint() { return MOODS[answers.mood] ? `These fit “${MOOD_NAMES[answers.mood]}”.` : "Or keep it open."; },
    get options() {
      const fits = MOODS[answers.mood];
      // Leave out genres with nothing in the chosen format and languages.
      const here = g => DEMO.some(m => m.genres.includes(g) && (!answers.format || answers.format === "any" || answers.format === "anime" || m.type === answers.format) && (!answers.langs.length || answers.langs.includes(m.lang)));
      return [["any", fits ? "Any of these" : "Any genre", ""], ...(fits || ALL_GENRES).filter(here).map(g => [g, g, ""])];
    } },
  { key:"who", title:"Who's watching?", hint:"",
    options:[["solo","Just me",""],["date","Partner / date",""],["friends","Friends",""],["family","Whole family","No horror"],["kids","With kids","Kid-safe only"]] },
  { key:"time", title:"How much time do you have?", hint:"", skip:a => a.format === "series" || a.format === "anime",
    options:[["short","About 2 hours","Under 125 min"],["medium","Around 2.5 hours","Under 160 min"],["any","All night","Any length"]] },
  { key:"era", title:"Fresh or classic?", hint:"",
    options:[["new","Latest","2021 onwards"],["modern","Modern hits","2010 to 2020"],["classic","Old gold","Before 2010"],["any","Surprise me",""]] },
  { key:"rating", title:"How picky are you?", hint:"Minimum rating.",
    options:[[0,"Anything fun",""],[7,"7+","Good"],[8,"8+","Only the best"]] },
  { key:"platforms", title:"Which apps do you have?", hint:"We pick the right one for you. Skip to search all.", multi:true, optional:true, skip:a => a.format === "anime",
    get options() {   // only apps that carry something where you live
      const here = new Set(DEMO.flatMap(m => m.providers));
      return Object.entries(PLATFORMS).filter(([v]) => here.has(v)).map(([v,p]) => [v, p.name, ""]);
    } }
];

const stage = document.getElementById("stage");
const savedPlatforms = () => JSON.parse(localStorage.getItem("platforms") || "[]");
const fresh = () => ({ langs:[], platforms:savedPlatforms(), ...(getProfile() && { age:profileAge() }) });
let answers = fresh(), step = 0, run = 0;

// Build elements with text nodes only, so API text is never parsed as HTML.
function el(tag, props = {}, ...kids) {
  const node = document.createElement(tag);
  for (const [k,v] of Object.entries(props)) {
    if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else if (v !== undefined && v !== null) node.setAttribute(k, v);
  }
  node.append(...kids.flat().filter(k => k !== null && k !== undefined && k !== false && k !== ""));
  return node;
}
const link = (cls, href, text) => el("a", { class:cls, href, target:"_blank", rel:"noopener" }, text);
const show = (...nodes) => { document.body.classList.remove("welcome"); stage.replaceChildren(...nodes); window.scrollTo(0,0); };
const image = (src, alt) => el("img", { src, alt, referrerpolicy:"no-referrer", onerror:e => e.target.remove() });

function poster(m) {
  const box = el("div", { class:"poster" },
    el("div", { class:"art" }, el("div", {}, el("b", {}, m.title), el("small", {}, `${LANGS[m.lang] || ""} · ${m.year || ""}`))));
  if (m.poster) box.append(image(m.poster, `${m.title} poster`));
  return box;
}

// IMDb and Rotten Tomatoes side by side where known, otherwise the one rating we have.
const ratingText = m => [m.imdbScore && `IMDb ${m.imdbScore}`, m.rtScore && `RT ${m.rtScore}%`].filter(Boolean).join(" · ") || (m.rating && `★ ${m.rating}`);

// A poster card with the facts needed to choose at a glance.
const card = (m, open) => el("button", { class:"card", onclick:() => { Sound.select(); open(); }, onmouseenter:Sound.hover },
  poster(m),
  el("strong", {}, m.title),
  el("span", {}, [ratingText(m), m.year, LANGS[m.lang]].filter(Boolean).join(" · ")),
  m.genres && el("span", {}, m.genres.slice(0,2).join(", ")),
  m.sources?.length > 0 && el("em", {}, `${m.sources.length} recommend${m.sources.length > 1 ? "" : "s"} it`),
  m.providers?.[0] && el("em", {}, PLATFORMS[m.providers[0]].name));

const shelf = (title, items, open) => items.length > 0 && el("section", { class:"shelf" },
  el("h3", {}, title),
  el("div", { class:"row" }, items.map((m, i) => card(m, () => open(m, i)))));

const setTab = name => ["Home","Find","Saved"].forEach(t => {
  const button = document.getElementById("tab" + t);
  if (t === name) button.setAttribute("aria-current", "page"); else button.removeAttribute("aria-current");
});

/* ---------- Saved list, kept on this device ---------- */
const savedList = () => JSON.parse(localStorage.getItem("saved") || "[]");
const sameTitle = (a, b) => a.title === b.title && a.year === b.year;
function toggleSaved(m, live) {
  const list = savedList(), at = list.findIndex(x => sameTitle(x, m));
  if (at >= 0) list.splice(at, 1);
  else { const { reviews, similar, close, ...keep } = m; list.unshift({ ...keep, live }); }
  localStorage.setItem("saved", JSON.stringify(list));
  return at < 0;
}
function saved() {
  run++;
  setTab("Saved");
  const list = savedList();
  if (!list.length) return show(el("section", { class:"screen empty" },
    el("h2", {}, "Nothing saved yet"), el("p", {}, "Tap Save on any title to keep it for later."),
    el("button", { class:"cta", onclick:start }, "Find something")));
  show(el("section", { class:"screen" }, el("h3", {}, "Saved for later"),
    el("div", { class:"grid" }, list.map(m => card(m, () => detail({ picks:[m], live:m.live, dropped:[], browse:true }, 0))))));
}

function start() { Sound.boom(); answers = fresh(); step = 0; ask(); }

/* ---------- Start screen: two choices ---------- */
function signup() {
  run++;
  setTab("");
  const p = getProfile() || {};
  const field = (label, control) => el("label", {}, label, control);
  const name = el("input", { name:"name", required:"", maxlength:"30", autocomplete:"given-name", value:p.name });
  const age = el("input", { name:"age", type:"number", required:"", min:"5", max:"110", inputmode:"numeric", value:p.age });
  const country = el("select", { name:"country" }, COUNTRIES.map(c => el("option", c === (p.country || "India") ? { selected:"" } : {}, c)));
  const form = el("form", { class:"screen start signup", onsubmit:e => {
    e.preventDefault();
    if (!name.value.trim()) return name.focus();
    saveProfile({ name:name.value.trim(), age:+age.value, country:country.value });
    // Start clean, so nothing chosen for a different age or place is reused.
    featured = undefined; lastResults = undefined; answers = fresh();
    // A different country has a different catalogue, so load the app again.
    if (daily && (REGION_CODES[country.value] || "US") !== catalogueRegion) return location.reload();
    Sound.boom();
    welcome();
  } },
    el("h1", {}, p.name ? "Your profile" : "Let's get to know you"),
    field("Your name", name), field("Your age", age), field("Where do you live?", country),
    el("p", { class:"why" }, "Used to pick suitable titles and order languages. It stays on this device."),
    el("button", { class:"cta", type:"submit" }, p.name ? "Save" : "Continue"));
  show(form);
  document.body.classList.add("welcome");
}

function welcome() {
  if (!getProfile()) return signup();
  run++;
  setTab("");
  // Only well-known, grown-up-safe posters sit behind the headline.
  const pool = visible().filter(m => m.poster && !forChildren(m) && (!m.tmdb || (m.votes >= 1000 && m.rating >= 7))).sort(() => Math.random() - .5).slice(0, 18);
  // Each column is listed twice so the drift can loop without a gap.
  const wall = el("div", { class:"wall", "aria-hidden":"true" }, [0,1,2].map(c => {
    const column = pool.filter((_, i) => i % 3 === c);
    return el("div", {}, [...column, ...column].map(poster));
  }));
  show(el("section", { class:"screen start home" }, wall,
    el("p", { class:"kicker" }, `Hi ${getProfile().name}`),
    el("h1", {}, "Tonight, watch something ", el("i", {}, "great.")),
    el("button", { class:"cta", onclick:start }, "Find"),
    el("button", { class:"ghost", onclick:() => { Sound.select(); home(); } }, "Browse collection")));
  document.body.classList.add("welcome");
}

/* ---------- Browse: a featured title and rows ---------- */
let featured;
// Outside the questions, the profile's age decides what is shown.
const visible = () => DEMO.filter(m => ageOk(m, profileAge()));
function home() {
  run++;
  setTab("Home");
  featured ||= visible().filter(m => m.rating >= 8.3).sort(() => Math.random() - .5)[0] || visible()[0];
  const browse = (list, m) => detail({ picks:list, live:false, dropped:[], browse:true }, list.indexOf(m));
  // Scored and sorted once: thousands of titles are too many to redo for every row.
  const adult = profileAge() >= 18;
  const ranked = visible().filter(m => !(m.tmdb && adult && forChildren(m))).map(m => [score(m), m]).sort((x,y) => y[0] - x[0]).map(x => x[1]);
  const row = (title, filter, sort) => {
    const matches = ranked.filter(filter);
    const list = (sort ? matches.sort(sort) : matches).slice(0, 20);
    return shelf(title, list, m => browse(list, m));
  };
  show(el("div", { class:"screen" },
    el("section", { class:"billboard" },
      featured.poster && el("div", { class:"billboard-art" }, image(featured.poster, "")),
      el("div", { class:"billboard-text" },
        el("div", { class:"kicker" }, "Featured"),
        el("h1", {}, featured.title),
        el("div", { class:"meta" }, el("b", {}, `★ ${featured.rating}`), [featured.year, LANGS[featured.lang], ...featured.genres].map(t => el("span", {}, String(t)))),
        el("p", {}, featured.overview),
        el("div", { class:"actions" },
          el("button", { class:"cta", onclick:start }, "Find my film or series"),
          el("button", { class:"ghost", onclick:() => browse([featured], featured) }, "More info")))),
    el("button", { class:"banner", onclick:() => { Sound.select(); animeCollection(); } },
      el("strong", {}, "Anime collection"), el("span", {}, "Search films and series")),
    el("button", { class:"banner", onclick:() => { Sound.select(); allTitles(); } },
      el("strong", {}, "All films and series"), el("span", {}, `Browse all ${visible().length} titles`)),
    daily?.new.length && profileAge() >= 18 && shelf(`New releases, checked ${daily.updated}`, daily.new,
      (m) => detail({ picks:[m], live:false, dropped:[], browse:true }, 0)),
    row("Most recommended across the web", m => m.sources.length > 1, (x,y) => y.sources.length - x.sources.length),
    row("Top rated films", m => m.type === "movie" && !m.gem && m.rating && (!m.tmdb || m.votes >= 500)),
    row("Series worth a weekend", m => m.type === "series"),
    row("Hidden gems you may have missed", m => m.gem),
    row("Latest", m => m.year >= 2021, (x,y) => y.year - x.year),
    orderedLangs().map(code => {
      const name = LANGS[code], n = ranked.filter(m => m.lang === code).length;
      return n >= 3 && row(`In ${name}`, m => m.lang === code);
    }),
    row("Watch with the family", m => m.kid)));
}

// Every title the profile's age allows, with search and filters. Shown a screenful at a time.
function allTitles() {
  run++;
  setTab("Home");
  const list = visible().sort((x,y) => score(y) - score(x));
  const grid = el("div", { class:"grid" }), status = el("p", { class:"why" });
  let found = [], count = 0;
  const more = el("button", { class:"ghost wide", onclick:() => addMore() }, "Load more");
  const back = () => { run++; show(screen); };
  function addMore() {
    grid.append(...found.slice(count, count + 60).map(m => card(m, () => detail({ picks:[m], live:false, dropped:[], browse:true, from:back }, 0))));
    count = Math.min(count + 60, found.length);
    more.hidden = count >= found.length;
    status.textContent = found.length ? `Showing ${count} of ${found.length}.` : "Nothing found.";
  }
  function filter() {
    const text = search.value.trim().toLowerCase();
    found = list.filter(m => (!text || m.title.toLowerCase().includes(text)) &&
      (!type.value || m.type === type.value) && (!lang.value || m.lang === lang.value));
    count = 0;
    grid.replaceChildren();
    addMore();
  }
  const search = el("input", { type:"search", placeholder:"Search films and series", "aria-label":"Search films and series", oninput:filter });
  const choose = (label, options) => el("select", { "aria-label":label, onchange:filter },
    options.map(([value, name]) => el("option", { value }, name)));
  const type = choose("Type", [["","Films and series"],["movie","Films"],["series","Series"]]);
  const lang = choose("Language", [["","All languages"], ...orderedLangs().map(c => [c, LANGS[c]])]);
  const screen = el("section", { class:"screen" }, el("h3", {}, `All ${list.length} films and series`),
    el("div", { class:"search filters" }, search, type, lang), grid, status, more);
  filter();
  show(screen);
}

/* ---------- Questions ---------- */
const flow = () => QUESTIONS.filter(q => !q.skip?.(answers));

function ask() {
  const list = flow(), q = list[step], last = step === list.length - 1;
  if (q.key === "time") delete answers.skippedTime;
  // A genre picked for an earlier mood may not fit the new one.
  if (q.key === "genre" && answers.genre !== undefined && !q.options.some(([v]) => v === answers.genre)) delete answers.genre;
  const chosen = v => q.multi ? (answers[q.key] || []).includes(v) : answers[q.key] === v;
  const next = el("button", { class:"cta", onclick:advance }, last ? "Show my picks" : "Next");
  const cards = q.options.map(([value, label, sub]) =>
    el("button", { class:"opt", "aria-pressed":String(chosen(value)), onmouseenter:Sound.hover, onclick:e => pick(value, e.currentTarget) },
      el("strong", {}, label), sub && el("small", {}, sub)));

  function sync() { next.disabled = !q.optional && (q.multi ? !(answers[q.key]||[]).length : answers[q.key] === undefined); }
  function pick(value, button) {
    Sound.select();
    if (q.multi) {
      const values = answers[q.key] || [];
      answers[q.key] = values.includes(value) ? values.filter(x => x !== value) : [...values, value];
      button.setAttribute("aria-pressed", String(answers[q.key].includes(value)));
      sync();
    } else {
      answers[q.key] = value;
      cards.forEach(c => c.setAttribute("aria-pressed", String(c === button)));
      sync();
      const at = step, id = run;
      setTimeout(() => { if (step === at && run === id) advance(); }, 250);
    }
  }
  function advance() {
    Sound.whoosh();
    if (step >= flow().length - 1) return search();
    step++; ask();
  }

  run++;
  setTab("Find");
  sync();
  show(el("section", { class:"screen q" },
    el("div", { class:"progress" }, el("span", { style:`width:${(step + 1) / list.length * 100}%` })),
    el("div", { class:"step" }, `Question ${step + 1} of ${list.length}`),
    el("h2", {}, q.title), el("p", { class:"hint" }, q.hint),
    el("div", { class:"options" }, q.key !== "langs" ? cards : languageGroups().flatMap(([heading, codes], g, all) => {
      const from = g ? all[0][1].length : 0;
      return [el("h3", {}, heading), ...cards.slice(from, from + codes.length)];
    })),
    el("div", { class:"nav" },
      el("button", { class:"ghost", onclick:() => { if (step) { step--; ask(); } else welcome(); } }, "Back"),
      next)));
}

async function search() {
  const id = ++run;
  if (answers.format === "series" || answers.format === "anime") answers.time = "any";
  if (answers.format === "anime") answers.langs = [];
  localStorage.setItem("platforms", JSON.stringify(answers.platforms));
  const reel = el("div", { class:"reel" }, poster(DEMO[0]));
  show(el("section", { class:"screen loading" }, reel, el("h2", {}, "Lining up your picks…")));
  Sound.drumroll();
  const spin = setInterval(() => reel.replaceChildren(poster(DEMO[Math.random() * DEMO.length | 0])), 130);
  const [out] = await Promise.all([
    recommend(answers).catch(e => ({ picks:[], dropped:[], error:e.message })),
    new Promise(r => setTimeout(r, 1900))
  ]);
  clearInterval(spin);
  if (id !== run) return;   // user navigated away
  if (!out.picks.length) return show(el("section", { class:"screen loading" },
    el("h2", {}, "Nothing matched that combination"),
    el("p", { class:"note" }, out.error || noMatchHint()),
    el("p", {}, el("button", { class:"cta", onclick:() => { step = 0; ask(); } }, "Change answers"))));
  Sound.reveal();
  shown = out.picks.map(pickId);
  lastResults = out;
  results(out);
}

// Says why a combination came up empty.
function noMatchHint() {
  const wanted = wantedGenres(answers);
  if (wanted.includes("Horror") && wanted.length === 1) {
    if (answers.who === "family") return "Horror is left out when the whole family is watching. Change who's watching, or pick another mood.";
    if (ageLimit(answers) < 18) return "We have no horror here that suits this age and these answers.";
  }
  return wanted.length ? "We have nothing in that genre or mood for this language and format. Add a language or change the mood."
    : "Try another language, format or audience.";
}

// Six different titles for the same answers.
let shown = [];
const pickId = m => `${m.title}|${m.year}`;
async function refresh(button) {
  const id = run;
  Sound.whoosh();
  button.disabled = true;
  button.textContent = "Finding more…";
  try {
    let out = await recommend({ ...answers, exclude:shown }), restarted = false;
    if (!out.picks.length) { out = await recommend(answers); shown = []; restarted = true; }
    if (id !== run) return;   // user navigated away
    if (!out.picks.length) throw new Error("empty");
    shown.push(...out.picks.map(pickId));
    lastResults = { ...out, restarted };
    Sound.reveal();
    results(lastResults);
  } catch {
    button.disabled = false;
    button.textContent = "Refresh collection";
  }
}

/* ---------- Your six picks ---------- */
let lastResults;
function results(out) {
  run++;
  setTab("Find");
  const cards = out.picks.map((m, i) => {
    const app = PLATFORMS[bestPlatform(m, answers.platforms)];
    // The age check is the same for every card, so it is left off here.
    const why = matchReasons(m, out).filter(r => !r.startsWith("Checked for age")).slice(0, 2);
    return el("button", { class:"pick", style:`animation-delay:${i * 90}ms`, onmouseenter:Sound.hover, onclick:() => { Sound.select(); detail(out, i); } },
      poster(m),
      el("span", { class:"rank" }, String(i + 1)),
      el("strong", {}, m.title),
      el("span", {}, [ratingText(m), m.year, LANGS[m.lang]].filter(Boolean).join(" · ")),
      el("span", {}, m.genres.slice(0,3).join(", ")),
      why.map(r => el("small", {}, r)),
      el("em", {}, [m.close && "Close match", app?.name].filter(Boolean).join(" · ")));
  });
  const row = el("div", { class:"picks" }, cards);
  const scroll = direction => row.scrollBy({ left:direction * row.clientWidth * .8, behavior:"smooth" });
  const exact = out.picks.filter(m => !m.close).length;
  const notes = [
    out.restarted && "You've seen everything that fits, so we've started again from the top.",
    out.error,
    out.dropped.length && `${exact ? `${exact} of these matched everything. The rest are` : "Nothing matched everything, so these are"} close matches: we relaxed ${out.dropped.join(", ")}.`,
    out.picks.length < PICKS && `Only ${out.picks.length} title${out.picks.length > 1 ? "s" : ""} here fit your ${wantedGenres(answers).length ? "genre or mood, " : ""}language, format and age. We don't pad the list with other genres.`
  ].filter(Boolean);

  show(el("section", { class:"screen" },
    el("div", { class:"picks-head" },
      el("div", {},
        el("h2", {}, `Your ${out.picks.length} best picks`),
        el("p", {}, "Scroll across and tap a card for the full details.")),
      el("div", { class:"arrows" },
        el("button", { class:"ghost", "aria-label":"Scroll left", onclick:() => scroll(-1) }, "‹"),
        el("button", { class:"ghost", "aria-label":"Scroll right", onclick:() => scroll(1) }, "›"))),
    row,
    notes.map(n => el("p", { class:"note" }, n)),
    el("div", { class:"more" },
      el("p", {}, "Not feeling these?"),
      el("button", { class:"cta", onclick:e => refresh(e.currentTarget) }, "Refresh collection"),
      el("button", { class:"ghost", onclick:() => { step = 0; ask(); } }, "Change answers"))));
}

/* ---------- Title page ---------- */
function matchReasons(m, out) {
  const a = answers, limit = ageLimit(a), moodHits = m.genres.filter(g => (MOODS[a.mood] || []).includes(g));
  return [
    a.langs.includes(m.lang) && `In ${LANGS[m.lang]}, as you asked`,
    moodHits.length && `${moodHits.join(" and ")}, picked for “${MOOD_NAMES[a.mood]}”`,
    m.genres.includes(a.genre) && `Your genre: ${a.genre}`,
    a.fame === "gems" && (m.gem || m.source) && "A lesser-known find",
    a.rating && m.rating >= a.rating && `Clears your ${a.rating}+ bar`,
    m.providers.some(p => a.platforms.includes(p)) && "On an app you have",
    m.sources?.length && `Recommended by ${m.sources.length} publication${m.sources.length > 1 ? "s" : ""}`,
    youtubeMentions(m, out.yt) && `Named by ${youtubeMentions(m, out.yt)} YouTube channels`,
    `Checked for age ${AGES[a.age]}` + (limit < 13 ? ": family-safe only" : limit < 18 ? ": teen-friendly only" : "")
  ].filter(Boolean);
}

// Demo similarity: shared genres count most, then language.
const similarTo = m => DEMO.filter(x => x !== m && x.title !== m.title)
  .map(x => ({ x, s:x.genres.filter(g => m.genres.includes(g)).length * 2 + (x.lang === m.lang) + (x.type === m.type) }))
  .filter(o => o.s >= 3).sort((p,q) => q.s - p.s || q.x.rating - p.x.rating).slice(0, 12).map(o => o.x);

function detail(out, index) {
  const id = ++run;
  const m = out.picks[index], quizzed = !out.browse;
  const owned = quizzed ? answers.platforms : savedPlatforms();
  const platform = bestPlatform(m, owned), p = PLATFORMS[platform];
  const q = encodeURIComponent(m.title), qy = encodeURIComponent(`${m.title} ${m.year || ""}`);
  const hours = m.runtime ? `${Math.floor(m.runtime / 60)}h ${m.runtime % 60}m` : "";

  const both = [m.imdbScore && ["IMDb", `${m.imdbScore}/10`], m.rtScore && ["Rotten Tomatoes", `${m.rtScore}%`]].filter(Boolean);
  const scores = both.length && !out.live ? both : m.anime ? (m.rating ? [["AniList", `${m.rating}/10`]] : []) : m.tmdb && !out.live ? (m.rating ? [["TMDB", `${m.rating}/10`, `${m.votes.toLocaleString("en-IN")} votes`]] : []) : out.live ? m.scores : m.rating ? [["IMDb", `about ${m.rating}/10`]] : [];
  const reason = m.anime ? "See JustWatch below for where to stream it." : !p ? (out.live ? "No supported subscription app lists it right now." : "Streaming app not checked yet. See JustWatch below.")
    : m.checked ? `Checked ${m.checked}. Availability data from JustWatch.`
    : !out.live ? "Not verified yet. Please check JustWatch below."
    : owned.includes(platform) ? "Auto-picked from the apps you have."
    : "Not on your selected apps, but available here.";
  const elsewhere = [
    ["Metacritic", `https://www.metacritic.com/search/${q}/`],
    ["Letterboxd", `https://letterboxd.com/search/${q}/`],
    ["JustWatch", m.watchLink || `https://www.justwatch.com/${(catalogueRegion === "GB" ? "uk" : catalogueRegion.toLowerCase())}/search?q=${q}`],
    ["Reddit talk", `https://www.reddit.com/search/?q=${qy}`],
    ["Google", `https://www.google.com/search?q=${qy}`]
  ];
  if (m.anime) elsewhere.unshift(["AniList", m.url]);

  // IMDb and Rotten Tomatoes: search pages first, swapped for the exact title once it is looked up.
  const imdbPage = link("ghost", `https://www.imdb.com/find/?q=${qy}&s=tt`, "IMDb rating and more like this");
  const imdbReviews = link("ghost", `https://www.imdb.com/find/?q=${qy}&s=tt`, "IMDb reviews");
  const tomatoes = link("ghost", `https://www.rottentomatoes.com/search?search=${q}`, "Rotten Tomatoes scores and reviews");
  const exactLinks = ({ imdb, rt }) => {
    if (imdb) {
      imdbPage.href = `https://www.imdb.com/title/${imdb}/`;
      imdbReviews.href = `https://www.imdb.com/title/${imdb}/reviews/`;
    }
    if (rt) tomatoes.href = `https://www.rottentomatoes.com/${rt}`;
  };

  const about = el("p", { class:"about" }, m.about || m.overview);
  const facts = el("dl", { class:"facts" });
  const source = el("p", { class:"why" });
  const basics = {
    Type:(m.anime ? "Anime " : "") + (m.type === "series" ? "series" : "film"), Language:LANGS[m.lang], Released:m.year, Runtime:hours,
    Genres:m.genres.join(", "), Certificate:m.certificate, Known:m.gem ? "Hidden gem" : ""
  };
  const fill = extra => facts.replaceChildren(...Object.entries({ ...basics, ...extra })
    .filter(([,v]) => v).flatMap(([k,v]) => [el("dt", {}, k), el("dd", {}, String(v))]));
  fill(m.facts);

  const similar = m.anime ? [] : out.live ? m.similar : similarTo(m).filter(x => ageOk(x, quizzed ? ageLimit(answers) : profileAge()));
  const openSimilar = async (x, i) => {
    if (!out.live) return detail({ ...out, picks:similar, browse:out.browse }, i);
    const wait = ++run;
    try {
      const full = await liveDetails(x.type, x.id, await providerIds());
      if (wait !== run) return;
      // Recommendations have not been through the age filter, so check before showing.
      const limit = ageLimit(answers);
      if (quizzed && limit < 18 && !SAFE[limit < 13 ? 10 : 15].includes(full.certificate)) return alert("Not rated as suitable for this age.");
      detail({ ...out, picks:[full] }, 0);
    } catch { alert("Could not load that title just now."); }
  };
  const under18 = (quizzed ? ageLimit(answers) : profileAge()) < 18;

  show(el("div", { class:"screen" },
    el("section", { class:"result" },
      poster(m),
      el("div", {},
        el("div", { class:"kicker" }, !quizzed ? (m.type === "series" ? "Series" : "Film") : `${m.close ? "Close match" : "Your pick"} ${index + 1} of ${out.picks.length}`),
        el("h2", {}, m.title),
        el("div", { class:"meta" }, [m.year, LANGS[m.lang], hours, m.certificate, ...m.genres.slice(0,3)].filter(Boolean).map(t => el("span", {}, String(t)))),
        el("div", { class:"scores" }, scores.map(([name, value, votes]) => el("div", {}, el("b", {}, value), el("span", {}, name), votes && el("small", {}, votes)))),
        el("div", { class:"where" },
          el("div", { class:"actions" },
            p && link("cta", p.url(q), `Watch on ${p.name}`),
            link("ghost", m.trailer || `https://www.youtube.com/results?search_query=${qy}+official+trailer`, "Trailer"),
            el("button", { class:"ghost", onclick:e => { Sound.select(); e.currentTarget.textContent = toggleSaved(m, out.live) ? "Saved" : "Save"; } }, savedList().some(x => sameTitle(x, m)) ? "Saved" : "Save"),
            el("button", { class:"ghost", onclick:() => { if (quizzed) results(lastResults); else (out.from || home)(); } }, quizzed ? "Back to your picks" : "Back to browse")),
          el("p", {}, reason)),
        quizzed && el("ul", { class:"reasons" }, matchReasons(m, out).map(r => el("li", {}, r))),
        )),

    !under18 && el("section", {}, el("h3", {}, "Ratings and reviews"),
      el("div", { class:"sources" }, imdbPage, imdbReviews, tomatoes)),

    m.sources?.length > 0 && !under18 && el("section", {}, el("h3", {}, "Who recommends it"),
      el("div", { class:"sources" }, m.sources.map(s => link("ghost", s.url, s.name)))),

    el("div", { class:"columns" },
      el("section", {}, el("h3", {}, "About"), about, source),
      el("section", {}, el("h3", {}, "Details"), facts)),

    !under18 && el("section", {}, el("h3", {}, "Check what others say"), el("div", { class:"sources" }, elsewhere.map(([name, url]) => link("ghost", url, name)))),

    quizzed && out.picks.length > 1 && el("section", {}, el("h3", {}, "Compare your shortlist"),
      el("div", { class:"table" }, el("table", {},
        el("tr", {}, ["Title","Rating","Year","Language","Genres","App"].map(h => el("th", {}, h))),
        out.picks.map((x,i) => el("tr", { class:i === index ? "current" : "" },
          el("td", {}, el("button", { onclick:() => detail(out, i) }, x.title)),
          [x.rating || "–", x.year, LANGS[x.lang] || x.lang, x.genres.slice(0,2).join(", "), PLATFORMS[bestPlatform(x, owned)]?.name || "–"].map(v => el("td", {}, String(v)))))))),

    shelf(out.live ? "Viewers also liked" : "Similar in this catalogue", similar || [], openSimilar)));

  if (!under18 && !m.anime) siteIds(m).then(ids => { if (id === run) exactLinks(ids); }).catch(() => {});

  // Without live data, fill in cast, crew and a longer synopsis once they arrive.
  if (!out.live && !m.anime && !m.tmdb) {   // Wikipedia is matched by name, so only for hand-picked titles
    source.textContent = "Loading more details…";
    wikiDetails(m).then(d => {
      if (id !== run) return;
      if (d.about) about.textContent = d.about;
      fill(d.facts);
      source.replaceChildren(...(d.wikiUrl ? ["Synopsis from ", link("", d.wikiUrl, "Wikipedia"), " (CC BY-SA). Credits from Wikidata."] : []));
    }).catch(() => { if (id === run) source.textContent = "More details could not be loaded just now."; });
  }
}

/* ---------- Header controls ---------- */
const $ = id => document.getElementById(id);
$("homeBtn").onclick = welcome;
$("profileBtn").onclick = () => { $("settings").close("cancel"); signup(); };
$("tabHome").onclick = home;
$("tabSaved").onclick = saved;
$("tabFind").onclick = () => { if (lastResults) results(lastResults); else start(); };
$("soundBtn").setAttribute("aria-pressed", String(Sound.fx));
$("soundBtn").onclick = e => { const on = Sound.toggleFx(); e.currentTarget.setAttribute("aria-pressed", String(on)); if (on) Sound.select(); };
$("musicBtn").onclick = e => e.currentTarget.setAttribute("aria-pressed", String(Sound.toggleMusic()));
$("settingsBtn").onclick = () => {
  const k = keys();
  $("tmdbKey").value = k.tmdb; $("omdbKey").value = k.omdb; $("youtubeKey").value = youtubeKey();
  $("settings").returnValue = "";
  $("settings").showModal();
};
$("settings").addEventListener("close", () => {
  if ($("settings").returnValue !== "save") return;
  localStorage.setItem("tmdbKey", $("tmdbKey").value.trim());
  localStorage.setItem("omdbKey", $("omdbKey").value.trim());
  localStorage.setItem("youtubeKey", $("youtubeKey").value.trim());
  providerCache = undefined;
});

const local = ["localhost","127.0.0.1"].includes(location.hostname);
$("keyFields").hidden = !local;
// Makes the app installable and usable offline once it is online.
if (!local && "serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
welcome();
// Redraw the home screen once posters arrive, if the visitor is still on it.
const redraw = () => { if (stage.querySelector(".start.home")) welcome(); else if (stage.querySelector(".billboard")) home(); };
loadDaily().then(redraw).catch(() => {});
loadPosters().then(redraw).catch(() => {});
