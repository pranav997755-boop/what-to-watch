// Name, age and location. Kept on this device only; nothing is sent anywhere.
const COUNTRIES = ["India","Australia","Bangladesh","Canada","Germany","Indonesia","Japan","Nepal","Saudi Arabia","Singapore","South Korea","Sri Lanka","United Arab Emirates","United Kingdom","United States","Other"];

const getProfile = () => { try { return JSON.parse(localStorage.getItem("profile")); } catch { return null; } };
const saveProfile = p => localStorage.setItem("profile", JSON.stringify(p));

// The same age bands the questions use. Without a profile, assume a young viewer.
const ageBand = age => age < 13 ? 10 : age < 18 ? 15 : age < 26 ? 22 : age < 41 ? 30 : 50;
const profileAge = () => getProfile() ? ageBand(getProfile().age) : 15;

// Which languages come first depends on where the person is.
const INDIA_FIRST = ["en","hi","ko","ja","id"];
function languageGroups() {
  const inIndia = (getProfile()?.country || "India") === "India";
  const top = inIndia ? [...new Set([...INDIA_FIRST, ...Object.keys(INDIAN_LANGS)])] : Object.keys(WORLD_LANGS);
  const rest = Object.keys(LANGS).filter(code => !top.includes(code));
  return [[inIndia ? "Popular in India" : "World", top], [inIndia ? "More languages" : "Indian", rest]];
}
const orderedLangs = () => languageGroups().flatMap(([, codes]) => codes);
