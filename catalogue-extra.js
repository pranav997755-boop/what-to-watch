// Series and lesser-known titles for the demo. Same caveat as data.js:
// ratings are approximate and platforms are unverified samples.
// Columns: title | language | year | ~IMDb | genres | sample platform | kid safe | story | Wikipedia article
const parseExtra = (text, type) => text.trim().split("\n").map(line => {
  const [title, lang, year, rating, genres, provider, kid, overview, wiki] = line.split("|");
  return { title, lang, year:+year, runtime:0, rating:+rating, genres:genres.split(","), providers:[provider], kid:kid==="1", overview, type, wiki };
});

DEMO.push(...parseExtra(`
Masaan|hi|2015|8.0|Drama,Romance|netflix|0|Lives cross on the ghats of Varanasi as people try to outgrow grief and caste.|
Ankhon Dekhi|hi|2013|7.9|Drama,Comedy|netflix|0|A middle-aged man decides to believe only what he has seen himself.|
A Death in the Gunj|en|2016|7.5|Drama,Thriller|prime|0|A quiet young man unravels during a family holiday in McCluskieganj.|
Aruvi|ta|2016|8.3|Drama|prime|0|A young woman rejected by her family turns a TV show upside down.|
Kadaisi Vivasayi|ta|2021|8.6|Drama,Comedy|sonyliv|1|An old farmer, the last in his village still farming, is pulled into a court case.|
C/o Kancharapalem|te|2018|8.8|Drama,Romance|netflix|0|Four love stories from one neighbourhood, at four different ages.|
Ee.Ma.Yau.|ml|2018|8.1|Drama,Comedy|sonyliv|0|A son tries to give his father the grand funeral he promised.|
Thithi|kn|2015|8.0|Comedy,Drama|netflix|0|Three generations react to the death of a village's oldest man.|Thithi (film)
Killa|mr|2014|7.9|Drama,Family|netflix|1|A boy moves to a coastal town and learns to make friends again.|Killa (film)
Coherence|en|2013|7.2|Sci-Fi,Thriller,Mystery|prime|0|A dinner party splinters as a comet passes overhead.|Coherence (film)
The Man from Earth|en|2007|7.8|Sci-Fi,Drama|prime|0|A departing professor claims he has been alive for 14,000 years.|
`, "movie"), ...parseExtra(`
Panchayat|hi|2020|9.0|Comedy,Drama|prime|0|An engineering graduate takes a job as secretary of a village council.|Panchayat (TV series)
The Family Man|hi|2019|8.7|Action,Thriller,Comedy|prime|0|A middle-class father secretly works for an intelligence agency.|The Family Man (Indian TV series)
Scam 1992|hi|2020|9.2|Drama,Crime|sonyliv|0|The rise and fall of stockbroker Harshad Mehta.|
Sacred Games|hi|2018|8.5|Crime,Thriller,Drama|netflix|0|A police officer gets a warning from a gangster about a threat to Mumbai.|Sacred Games (TV series)
Kota Factory|hi|2019|9.0|Comedy,Drama|netflix|0|A student navigates the coaching-class city of Kota.|
Gullak|hi|2019|9.1|Comedy,Family,Drama|sonyliv|1|Small joys and squabbles of a middle-class family.|Gullak (TV series)
Paatal Lok|hi|2020|8.2|Crime,Thriller,Mystery|prime|0|A tired Delhi inspector lands the case of his career.|
Rocket Boys|hi|2022|8.9|Drama|sonyliv|0|Homi Bhabha and Vikram Sarabhai build India's science programmes.|
Delhi Crime|hi|2019|8.5|Crime,Drama,Thriller|netflix|0|A police team races to solve a shocking case in the capital.|
Malgudi Days|hi|1986|9.4|Family,Drama,Comedy|prime|1|R. K. Narayan's stories of life in a small town.|Malgudi Days (TV series)
Suzhal: The Vortex|ta|2022|8.1|Crime,Thriller,Mystery|prime|0|A missing girl exposes secrets in a factory town.|
Vadhandhi|ta|2022|7.9|Crime,Thriller,Mystery|prime|0|A police officer digs through rumours around a young woman's death.|Vadhandhi: The Fable of Velonie
Kerala Crime Files|ml|2023|7.8|Crime,Thriller|jiohotstar|0|A small team tracks a killer from one scrap of a clue.|
Stranger Things|en|2016|8.6|Sci-Fi,Horror,Drama|netflix|0|A boy vanishes and his friends stumble into something uncanny.|
Breaking Bad|en|2008|9.5|Crime,Drama,Thriller|netflix|0|A chemistry teacher turns to making drugs.|
Squid Game|ko|2021|8.0|Thriller,Drama,Action|netflix|0|Debt-ridden players compete in children's games with deadly stakes.|
`, "series"));

// Lesser-known picks: loved by those who found them, seen by fewer people.
const GEMS = ["Court","Thithi","Masaan","Ankhon Dekhi","A Death in the Gunj","Aruvi","Kadaisi Vivasayi","C/o Kancharapalem","Ee.Ma.Yau.","Killa","Coherence","The Man from Earth","Kumbalangi Nights","Vadhandhi","Kerala Crime Files","Suzhal: The Vortex","Gullak","Rocket Boys"];
DEMO.forEach(m => { m.type ||= "movie"; m.gem = GEMS.includes(m.title); });
