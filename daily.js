// Applies the result of the daily check (latest.json, written by update.py), if there is one.
let daily = null;

async function loadDaily() {
  const res = await fetch("latest.json", { cache:"no-cache" });
  if (!res.ok) return;   // no check has run yet
  daily = await res.json();
  DEMO.forEach(m => {
    const apps = daily.titles[`${m.title}|${m.year}`];
    if (apps) { m.providers = apps.filter(p => PLATFORMS[p]); m.checked = daily.updated; }
  });
  daily.new = daily.new.map(m => ({ ...m, providers:m.providers.filter(p => PLATFORMS[p]), runtime:0, sources:[], gem:false, kid:false, checked:daily.updated, daily:true }));
}
