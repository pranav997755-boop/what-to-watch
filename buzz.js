// Who recommends what. A snapshot of published lists, read on 24 December 2026.
// Only titles and links are recorded here, never the articles' text.
// [publication, page, "underrated" list?, titles]
const LISTS = [
  ["JustWatch","https://guides.justwatch.com/in/best-underrated-bollywood-movies",1,"Masaan|Ek Hasina Thi|Dasvidaniya"],
  ["Pinkvilla","https://www.pinkvilla.com/entertainment/news/underrated-bollywood-movies-1261487",1,"Udaan|Ankhon Dekhi|Khosla Ka Ghosla|Nil Battey Sannata|Lootera|The Lunchbox|Game Over|Monica, O My Darling"],
  ["High On Films","https://www.highonfilms.com/underrated-hindi-movies-of-the-2000s-decade/",1,"Pinjar"],
  ["Koimoi","https://koimoi.com/what-to-watch/10-underrated-hindi-movies-from-irrfans-paan-singh-tomar-to-sushant-singh-rajputs-sonchiriya-watch-them-now-thank-us-later",1,"Udaan|Masaan|The Lunchbox|Ship of Theseus|Paan Singh Tomar|Manorama Six Feet Under|Titli|Aligarh|Sonchiriya|Ankhon Dekhi"],
  ["Flickside","https://cdn.flickside.com/best-hindi-movies-on-youtube",1,"Pinjar|Jaane Bhi Do Yaaro|Shahid|Maqbool|Masaan|Aligarh|The Lunchbox"],
  ["Hollywood Reporter India","https://www.hollywoodreporterindia.com/features/insight/best-web-series-of-2026-so-far-the-boys-made-in-india-a-titan-story-aspirants-and-more",0,"Kohrra|Aspirants"],
  ["Pinkvilla","https://www.pinkvilla.com/entertainment/south/30-best-tamil-movies-of-all-time-their-imdb-rating-1195103",0,"Jai Bhim|Anbe Sivam|Raatchasan|Nayakan|Thani Oruvan|Kaakkaa Muttai|96|Vikram|Super Deluxe|Pariyerum Perumal|Kaithi|Visaranai|Asuran|Vikram Vedha|Aruvi"],
  ["Pinkvilla","https://www.pinkvilla.com/entertainment/south/pinkvilla-recommendations-5-must-watch-underrated-malayalam-films-on-ott-1397544",1,"Aattam"],
  ["Pinkvilla","https://www.pinkvilla.com/entertainment/south/9-best-south-indian-movies-of-all-time-to-watch-on-netflix-prime-video-and-other-ott-platforms-1340623",0,"Maharaja|Kantara|Kumbalangi Nights|C/o Kancharapalem|Rangasthalam|Athadu|Nayakan|Drishyam"],
  ["The Week","https://www.theweek.in/news/entertainment/2026/01/25/beyond-kantara-and-kgf-the-best-of-kannada-cinema-from-the-last-decade.html",0,"Kavaludaari|Ondu Motteya Kathe|Garuda Gamana Vrishabha Vahana|U Turn"],
  ["Cinemaholic","https://thecinemaholic.com/underrated-south-indian-movies",1,"Vedam|Lucia|Ulidavaru Kandanthe|Gamyam"],
  ["The News Minute","https://www.thenewsminute.com/flix/rakta-charitra-mahanati-telugu-films-online-deserve-watch-94960",0,"Mahanati|Rangasthalam|Baahubali: The Beginning|C/o Kancharapalem|Goodachari"],
  ["High On Films","https://www.highonfilms.com/best-regional-indian-movies-of-2010s/",0,"Premam|Court|Angamaly Diaries|Mahanati|Thondimuthalum Driksakshiyum|Kaakkaa Muttai|96|Sairat|Killa|Thithi|Ee.Ma.Yau.|Visaranai|Fandry|C/o Kancharapalem|Sudani from Nigeria|Drishyam"],
  ["Esquire India","https://www.esquireindia.co.in/entertainment/best-of-the-rest/best-marathi-movies-to-watch-from-natsamrat-to-sabar-bonda-10-essential-films-for-every-cinema-lover",0,"Harishchandrachi Factory|Natarang|Shwaas|Elizabeth Ekadashi"],
  ["LBB","https://lbb.in/pune/best-marathi-movies",0,"Harishchandrachi Factory|Natarang|Shwaas|Sairat|Court|The Disciple"],
  ["Film Companion","https://www.filmcompanion.in/fc-lists/nine-great-south-korean-films-available-on-streaming-platforms-parasite-okja-seoul-searching",0,"Train to Busan|Parasite|The Host|Forgotten"],
  ["Rolling Stone India","https://rollingstoneindia.com/50-must-see-korean-films-from-2000-to-2022",0,"Oldboy|Memories of Murder|I Saw the Devil|Train to Busan|The Handmaiden|The Wailing|The Host|Parasite"],
  ["DESIblitz","https://www.desiblitz.com/content/12-brilliant-korean-thrillers-for-desi-fans",0,"Forgotten|The Handmaiden|I Saw the Devil"]
];

// Titles the lists added to the catalogue. No rating or platform is recorded for these,
// because none was checked. Columns: title | language | year | genres | Wikipedia article
DEMO.push(...`
Udaan|hi|2010|Drama|Udaan (2010 film)
The Lunchbox|hi|2013|Romance,Drama|
Khosla Ka Ghosla|hi|2006|Comedy,Drama|
Nil Battey Sannata|hi|2016|Comedy,Drama,Family|
Manorama Six Feet Under|hi|2007|Thriller,Mystery,Crime|
Ek Hasina Thi|hi|2004|Thriller,Crime|Ek Hasina Thi (film)
Ship of Theseus|hi|2012|Drama|Ship of Theseus (film)
Paan Singh Tomar|hi|2012|Drama,Action,Crime|Paan Singh Tomar (film)
Titli|hi|2015|Crime,Drama,Thriller|Titli (2014 film)
Aligarh|hi|2016|Drama|Aligarh (film)
Sonchiriya|hi|2019|Action,Crime,Drama|
Pinjar|hi|2003|Drama,Romance|Pinjar (2003 film)
Maqbool|hi|2003|Crime,Drama,Thriller|
Jaane Bhi Do Yaaro|hi|1983|Comedy,Crime|
Shahid|hi|2013|Drama,Crime|Shahid (film)
Lootera|hi|2013|Romance,Drama|
Game Over|ta|2019|Thriller,Horror|Game Over (2019 film)
Monica, O My Darling|hi|2022|Crime,Thriller,Comedy|
Dasvidaniya|hi|2008|Comedy,Drama|
Jai Bhim|ta|2021|Drama,Crime|Jai Bhim (film)
Anbe Sivam|ta|2003|Drama,Comedy,Adventure|
Raatchasan|ta|2018|Thriller,Crime,Mystery|Ratsasan
Nayakan|ta|1987|Crime,Drama|Nayakan
Thani Oruvan|ta|2015|Action,Thriller|
Kaakkaa Muttai|ta|2014|Comedy,Drama|Kaaka Muttai
Super Deluxe|ta|2019|Drama,Comedy,Thriller|Super Deluxe (film)
Pariyerum Perumal|ta|2018|Drama|
Vikram Vedha|ta|2017|Action,Crime,Thriller|
Kaithi|ta|2019|Action,Thriller|Kaithi (2019 film)
Asuran|ta|2019|Action,Drama|Asuran (2019 film)
Visaranai|ta|2016|Crime,Drama,Thriller|
Premam|ml|2015|Romance,Comedy|
Drishyam|ml|2013|Thriller,Drama,Family|Drishyam
Angamaly Diaries|ml|2017|Action,Comedy,Crime|
Thondimuthalum Driksakshiyum|ml|2017|Comedy,Drama,Crime|
Sudani from Nigeria|ml|2018|Comedy,Drama|
Aattam|ml|2023|Drama,Mystery,Thriller|Aattam (2023 film)
Mahanati|te|2018|Drama|
Vedam|te|2010|Drama|Vedam (film)
Rangasthalam|te|2018|Action,Drama|
Gamyam|te|2008|Drama,Adventure|
Athadu|te|2005|Action,Thriller|
Goodachari|te|2018|Action,Thriller|
Lucia|kn|2013|Thriller,Drama|Lucia (2013 film)
Ondu Motteya Kathe|kn|2017|Comedy,Drama|
Kavaludaari|kn|2019|Thriller,Crime,Mystery|Kavaludaari
Ulidavaru Kandanthe|kn|2014|Crime,Drama|
Garuda Gamana Vrishabha Vahana|kn|2021|Crime,Action,Drama|
U Turn|kn|2016|Thriller,Mystery|U Turn (2016 film)
Fandry|mr|2013|Drama,Romance|
Shwaas|mr|2004|Drama,Family|
Natarang|mr|2010|Drama|Natarang
Harishchandrachi Factory|mr|2009|Comedy,Drama|Harishchandrachi Factory
Elizabeth Ekadashi|mr|2014|Family,Drama|
The Disciple|mr|2020|Drama|The Disciple (2020 film)
Oldboy|ko|2003|Thriller,Mystery,Action|Oldboy (2003 film)
Memories of Murder|ko|2003|Crime,Thriller,Mystery|
The Handmaiden|ko|2016|Thriller,Romance,Drama|
The Wailing|ko|2016|Horror,Mystery,Thriller|The Wailing (2016 film)
I Saw the Devil|ko|2010|Thriller,Crime,Action|
Forgotten|ko|2017|Thriller,Mystery|Forgotten (2017 film)
The Host|ko|2006|Horror,Action,Sci-Fi|The Host (2006 film)
`.trim().split("\n").map(line => {
  const [title, lang, year, genres, wiki] = line.split("|");
  return { title, lang, year:+year, genres:genres.split(","), wiki, type:"movie", runtime:0, rating:0, providers:[], kid:false, gem:false, overview:"" };
}));
DEMO.push(...[["Kohrra","pa",2023,["Crime","Thriller","Mystery"],"Kohrra"],["Aspirants","hi",2021,["Drama","Comedy"],"TVF Aspirants"]]
  .map(([title, lang, year, genres, wiki]) => ({ title, lang, year, genres, wiki, type:"series", runtime:0, rating:0, providers:[], kid:false, gem:false, overview:"" })));

// Attach each publication once per title.
DEMO.forEach(m => {
  m.sources = [];
  LISTS.forEach(([name, url, underrated, titles]) => {
    if (!titles.split("|").includes(m.title)) return;
    if (underrated) m.gem = true;
    if (!m.sources.some(s => s.name === name)) m.sources.push({ name, url });
  });
});
