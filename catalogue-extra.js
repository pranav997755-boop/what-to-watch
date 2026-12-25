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
Gullak|hi|2019|9.1|Comedy,Family,Drama|sonyliv|1|Small joys and squabbles of a middle-class family.|Gullak
Paatal Lok|hi|2020|8.2|Crime,Thriller,Mystery|prime|0|A tired Delhi inspector lands the case of his career.|
Rocket Boys|hi|2022|8.9|Drama|sonyliv|0|Homi Bhabha and Vikram Sarabhai build India's science programmes.|Rocket Boys (TV series)
Delhi Crime|hi|2019|8.5|Crime,Drama,Thriller|netflix|0|A police team races to solve a shocking case in the capital.|
Malgudi Days|hi|1986|9.4|Family,Drama,Comedy|prime|1|R. K. Narayan's stories of life in a small town.|Malgudi Days (TV series)
Suzhal: The Vortex|ta|2022|8.1|Crime,Thriller,Mystery|prime|0|A missing girl exposes secrets in a factory town.|
Vadhandhi|ta|2022|7.9|Crime,Thriller,Mystery|prime|0|A police officer digs through rumours around a young woman's death.|Vadhandhi: The Fable of Velonie
Kerala Crime Files|ml|2023|7.8|Crime,Thriller|jiohotstar|0|A small team tracks a killer from one scrap of a clue.|
Stranger Things|en|2016|8.6|Sci-Fi,Horror,Drama|netflix|0|A boy vanishes and his friends stumble into something uncanny.|
Breaking Bad|en|2008|9.5|Crime,Drama,Thriller|netflix|0|A chemistry teacher turns to making drugs.|
Squid Game|ko|2021|8.0|Thriller,Drama,Action|netflix|0|Debt-ridden players compete in children's games with deadly stakes.|
Mirzapur|hi|2018|8.4|Action,Crime,Thriller|prime|0|A carpet trader's crime empire draws two brothers into a fight for power.|Mirzapur (TV series)
Aarya|hi|2020|7.9|Crime,Thriller,Drama|jiohotstar|0|A mother is pulled into her family's drug trade to protect her children.|Aarya (TV series)
Special Ops|hi|2020|8.6|Action,Thriller|jiohotstar|0|An intelligence officer spends years hunting the man behind a series of attacks.|Special Ops (Indian TV series)
Criminal Justice|hi|2019|8.0|Crime,Drama,Thriller|jiohotstar|0|One night leaves a young man accused of murder and lost in the justice system.|Criminal Justice (Indian TV series)
Asur|hi|2020|8.4|Crime,Thriller,Mystery|jiohotstar|0|Forensic experts track a killer who draws on mythology.|Asur (web series)
Farzi|hi|2023|8.3|Crime,Thriller|prime|0|A small-time artist turns to printing fake money.|
Made in Heaven|hi|2019|8.3|Drama,Romance|prime|0|Two wedding planners see what Delhi's big weddings hide.|Made in Heaven (TV series)
Mumbai Diaries|hi|2021|8.5|Drama,Thriller|prime|0|Hospital staff struggle through the night of the Mumbai attacks.|Mumbai Diaries 26/11
Dahaad|hi|2023|7.6|Crime,Thriller,Mystery|prime|0|A small-town officer finds a pattern in the deaths of missing women.|
Kaala Paani|hi|2023|8.0|Drama,Thriller|netflix|0|A mystery illness strikes the Andaman islands.|
Jamtara|hi|2020|7.3|Crime,Drama|netflix|0|Young men in a small town run a phone scam.|Jamtara – Sabka Number Ayega
Khakee: The Bihar Chapter|hi|2022|8.2|Crime,Thriller,Action|netflix|0|A police officer goes after a feared gang lord in Bihar.|
The Railway Men|hi|2023|8.5|Drama,Thriller|netflix|0|Railway staff try to save lives on the night of the Bhopal gas leak.|
Little Things|hi|2016|8.2|Romance,Comedy,Drama|netflix|0|A young couple in Mumbai work through everyday life together.|Little Things (TV series)
TVF Pitchers|hi|2015|9.0|Comedy,Drama|zee5|0|Four friends quit their jobs to start a company.|
Mismatched|hi|2020|6.0|Romance,Comedy|netflix|0|A romantic boy and a coding-mad girl meet at a summer course.|Mismatched
Tabbar|hi|2021|8.2|Crime,Thriller,Drama|sonyliv|0|A father goes to any length to protect his family after an accident.|Tabbar
Maharani|hi|2021|7.9|Drama|sonyliv|0|A homemaker is suddenly made Chief Minister of Bihar.|Maharani (2021 TV series)
Undekhi|hi|2020|7.9|Crime,Thriller|sonyliv|0|A killing at a lavish wedding sets off a cover-up.|
Gyaarah Gyaarah|hi|2024|8.2|Mystery,Thriller,Crime|zee5|0|Two officers in different years talk over one radio to solve cold cases.|
Guns & Gulaabs|hi|2023|7.6|Comedy,Crime,Thriller|netflix|0|Gangsters, a mechanic and a new officer collide over an opium deal.|
Black Warrant|hi|2025|8.0|Crime,Drama|netflix|0|A new jailer learns how Tihar prison really works.|Black Warrant (TV series)
Heeramandi|hi|2024|6.4|Drama,Romance|netflix|0|Courtesans of Lahore fight for power as independence nears.|Heeramandi
Ghoul|hi|2018|7.0|Horror,Thriller|netflix|0|Something sinister arrives at a military detention centre.|Ghoul (miniseries)
Betaal|hi|2020|5.4|Horror,Action|netflix|0|A tunnel project wakes an undead army.|Betaal
Typewriter|hi|2019|6.3|Horror,Mystery|netflix|0|Children go ghost hunting in an old house in Goa.|Typewriter (TV series)
Adhura|hi|2023|6.5|Horror,Mystery|prime|0|A school reunion stirs up something left behind.|Adhura
Khauf|hi|2025|7.5|Horror,Thriller|prime|0|A woman moves into a hostel room with a dark past.|Khauf
Vilangu|ta|2022|7.9|Crime,Thriller|zee5|0|A sub-inspector hunts for answers after a headless body turns up.|Vilangu (TV series)
Ayali|ta|2023|8.6|Drama|zee5|0|A village girl fights a custom that ends girls' schooling.|Ayali
November Story|ta|2021|7.6|Crime,Thriller,Mystery|jiohotstar|0|A daughter tries to clear her father, a crime writer with failing memory.|
Inspector Rishi|ta|2024|7.4|Horror,Crime,Mystery|prime|0|An officer looks into deaths that villagers blame on a forest spirit.|
Dhootha|te|2023|8.0|Horror,Mystery,Thriller|prime|0|A journalist finds newspaper cuttings that foretell deaths.|Dhootha
Save the Tigers|te|2023|8.0|Comedy,Drama|jiohotstar|0|Three husbands try to manage trouble at home.|Save the Tigers
1000 Babies|ml|2024|7.4|Crime,Mystery,Thriller|jiohotstar|0|A dying woman's confession opens a disturbing case.|1000 Babies
Kingdom|ko|2019|8.3|Horror,Thriller,Action|netflix|0|A crown prince faces a plague that raises the dead.|Kingdom (South Korean TV series)
All of Us Are Dead|ko|2022|7.5|Horror,Action|netflix|0|Students are trapped in a school as a virus spreads.|
Sweet Home|ko|2020|7.2|Horror,Thriller|netflix|0|Residents of a block of flats fight people turning into monsters.|Sweet Home (TV series)
The Glory|ko|2022|8.1|Drama,Thriller|netflix|0|A woman carries out a long-planned revenge on her school bullies.|The Glory (TV series)
Crash Landing on You|ko|2019|8.7|Romance,Comedy,Drama|netflix|0|A paragliding accident drops a South Korean heiress into the North.|
Extraordinary Attorney Woo|ko|2022|8.6|Comedy,Drama|netflix|0|A brilliant autistic lawyer takes on her first cases.|
Hometown Cha-Cha-Cha|ko|2021|8.4|Romance,Comedy|netflix|0|A city dentist starts over in a seaside village.|
Move to Heaven|ko|2021|8.6|Drama|netflix|0|A young man and his uncle clear out the homes of people who have died.|
Vincenzo|ko|2021|8.4|Crime,Comedy|netflix|0|A mafia lawyer fights a corrupt company back in Korea.|Vincenzo (TV series)
The Haunting of Hill House|en|2018|8.5|Horror,Drama,Mystery|netflix|0|Siblings are still haunted by the house they grew up in.|The Haunting of Hill House (TV series)
Midnight Mass|en|2021|7.7|Horror,Drama|netflix|0|A new priest brings strange events to a small island.|Midnight Mass (miniseries)
Wednesday|en|2022|8.0|Comedy,Mystery,Fantasy|netflix|0|Wednesday Addams investigates murders at her new school.|Wednesday (TV series)
The Last of Us|en|2023|8.6|Action,Drama,Horror|jiohotstar|0|A smuggler escorts a girl across a ruined country.|The Last of Us (TV series)
Game of Thrones|en|2011|9.2|Action,Adventure,Fantasy|jiohotstar|0|Noble families battle for the throne of a divided kingdom.|
Chernobyl|en|2019|9.3|Drama,Thriller|jiohotstar|0|The nuclear disaster and the people sent to contain it.|Chernobyl (miniseries)
The Bear|en|2022|8.5|Comedy,Drama|jiohotstar|0|A fine-dining chef takes over his family's sandwich shop.|The Bear (TV series)
Modern Family|en|2009|8.5|Comedy,Family|jiohotstar|0|Three connected households muddle through family life.|
Loki|en|2021|8.2|Adventure,Fantasy,Sci-Fi|jiohotstar|0|The god of mischief is caught by the keepers of time.|Loki (TV series)
The Mandalorian|en|2019|8.6|Action,Adventure,Sci-Fi|jiohotstar|0|A lone bounty hunter takes charge of a mysterious child.|
Mindhunter|en|2017|8.6|Crime,Drama,Thriller|netflix|0|FBI agents interview killers to understand how they think.|Mindhunter (TV series)
The Crown|en|2016|8.6|Drama|netflix|0|The reign of Queen Elizabeth II.|The Crown (TV series)
Black Mirror|en|2011|8.7|Sci-Fi,Thriller|netflix|0|Separate stories about where technology could take us.|
Sex Education|en|2019|8.3|Comedy,Drama|netflix|0|An awkward teenager starts giving advice to his schoolmates.|Sex Education (TV series)
Bridgerton|en|2020|7.4|Romance,Drama|netflix|0|A family looks for love in London high society.|Bridgerton
Arcane|en|2021|9.0|Animation,Action,Adventure|netflix|0|Two sisters end up on opposite sides of a city at war.|Arcane (TV series)
The Boys|en|2019|8.6|Action,Comedy,Crime|prime|0|A group sets out to expose superheroes who abuse their power.|The Boys (TV series)
Reacher|en|2022|8.0|Action,Crime|prime|0|A drifting former military policeman is pulled into violent cases.|Reacher (TV series)
Fallout|en|2024|8.3|Action,Sci-Fi,Adventure|prime|0|A vault dweller steps out into a ruined Los Angeles.|Fallout (American TV series)
Fleabag|en|2016|8.7|Comedy,Drama|prime|0|A sharp, grieving woman talks us through her life in London.|
Alice in Borderland|ja|2020|7.7|Action,Thriller,Mystery|netflix|0|Friends must play deadly games in an emptied Tokyo.|Alice in Borderland (TV series)
Midnight Diner: Tokyo Stories|ja|2016|8.5|Drama|netflix|0|Late-night customers and their stories at a tiny Tokyo diner.|Midnight Diner
Girl from Nowhere|th|2018|7.7|Drama,Mystery,Thriller|netflix|0|A mysterious student exposes the secrets of each school she joins.|
Call My Agent!|fr|2015|8.3|Comedy,Drama|netflix|0|Talent agents in Paris juggle demanding film stars.|
`, "series"));

// Lesser-known picks: loved by those who found them, seen by fewer people.
const GEMS = ["Court","Thithi","Masaan","Ankhon Dekhi","A Death in the Gunj","Aruvi","Kadaisi Vivasayi","C/o Kancharapalem","Ee.Ma.Yau.","Killa","Coherence","The Man from Earth","Kumbalangi Nights","Vadhandhi","Kerala Crime Files","Suzhal: The Vortex","Gullak","Rocket Boys"];
DEMO.forEach(m => { m.type ||= "movie"; m.gem = GEMS.includes(m.title); });
