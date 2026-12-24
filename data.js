// Demo catalogue, used until API keys are added.
// Ratings are approximate and platforms are SAMPLE values: neither is verified.
// Columns: title | language | year | minutes | ~IMDb | genres | sample platform | kid safe | story
const DEMO = `
3 Idiots|hi|2009|170|8.4|Comedy,Drama|prime|0|Three engineering friends question the race for marks and what success really means.
Zindagi Na Milegi Dobara|hi|2011|155|8.2|Comedy,Drama,Adventure|netflix|0|Three friends take a road trip across Spain before one of them gets married.
Andhadhun|hi|2018|139|8.2|Thriller,Crime,Comedy|netflix|0|A pianist pretending to be blind walks into a murder.
Stree|hi|2018|128|7.5|Horror,Comedy|jiohotstar|0|A small town lives in fear of a spirit that takes men away at night.
Tumbbad|hi|2018|104|8.2|Horror,Fantasy,Thriller|prime|0|A man hunts for a cursed ancestral treasure, and greed keeps the score.
Dangal|hi|2016|161|8.3|Drama,Family,Action|netflix|1|A former wrestler trains his daughters to win for India.
Taare Zameen Par|hi|2007|165|8.3|Drama,Family|netflix|1|An art teacher sees what everyone else missed in a struggling child.
Dilwale Dulhania Le Jayenge|hi|1995|189|8.0|Romance,Drama,Family|prime|1|A trip across Europe turns into a love story that must win over a family.
Jab We Met|hi|2007|138|7.9|Romance,Comedy|prime|0|A chatty stranger on a train turns a heartbroken man's life around.
Chak De! India|hi|2007|153|8.1|Drama,Family|prime|1|A disgraced player coaches the women's hockey team to redemption.
Drishyam 2|ml|2021|152|8.4|Thriller,Crime,Drama|prime|0|Years later, the case against Georgekutty's family reopens.
Kumbalangi Nights|ml|2019|135|8.5|Drama,Comedy,Romance|prime|0|Four brothers in a fishing village learn to become a family.
Manjummel Boys|ml|2024|135|8.2|Thriller,Adventure,Drama|jiohotstar|0|A holiday turns into a desperate rescue inside a cave.
Premalu|ml|2024|156|7.8|Romance,Comedy|jiohotstar|0|A drifting graduate falls for a young professional in Hyderabad.
Vikram|ta|2022|175|8.3|Action,Thriller,Crime|jiohotstar|0|A black-ops squad chases a masked group through a drug cartel's world.
96|ta|2018|158|8.5|Romance,Drama|sunnxt|0|Two school sweethearts meet again after twenty-two years.
Soorarai Pottru|ta|2020|153|8.7|Drama|prime|0|A man fights to make air travel affordable for ordinary Indians.
Maharaja|ta|2024|141|8.4|Thriller,Crime,Drama|netflix|0|A barber's strange police complaint hides a much darker story.
RRR|te|2022|187|7.8|Action,Drama,Adventure|netflix|0|Two revolutionaries become friends, then rivals, in colonial India.
Baahubali: The Beginning|te|2015|159|8.0|Action,Fantasy,Adventure|jiohotstar|0|A young man discovers he is heir to a fallen kingdom.
Eega|te|2012|134|7.7|Fantasy,Action,Comedy|jiohotstar|1|A murdered man returns as a housefly to take revenge.
Jersey|te|2019|160|8.5|Drama|zee5|0|A former cricketer returns to the game at thirty-six for his son.
Sita Ramam|te|2022|163|8.5|Romance,Drama,Mystery|prime|0|An undelivered letter uncovers a love story from the 1960s.
KGF: Chapter 1|kn|2018|156|8.2|Action,Crime,Drama|prime|0|A man rises from the streets to the heart of a gold mine empire.
Kantara|kn|2022|148|8.2|Action,Thriller,Drama|prime|0|Land, faith and folklore collide in a coastal village.
777 Charlie|kn|2022|164|8.7|Family,Comedy,Drama,Adventure|jiohotstar|1|A lonely man's life changes when a playful dog moves in.
Sairat|mr|2016|174|8.3|Romance,Drama|zee5|0|Young love runs into the walls of caste.
Court|mr|2014|116|7.6|Drama|netflix|0|A folk singer's trial exposes the slow machinery of justice.
Pather Panchali|bn|1955|125|8.2|Drama|prime|1|A boy and his sister grow up in a poor village in Bengal.
Carry On Jatta|pa|2012|145|8.3|Comedy,Romance|prime|0|One small lie to win a bride snowballs into total chaos.
Inception|en|2010|148|8.8|Sci-Fi,Action,Thriller|netflix|0|A thief who steals secrets from dreams is asked to plant one.
Interstellar|en|2014|169|8.7|Sci-Fi,Drama,Adventure|prime|0|Explorers cross a wormhole to find humanity a new home.
The Dark Knight|en|2008|152|9.0|Action,Crime,Thriller|jiohotstar|0|Batman faces a criminal who only wants to watch Gotham burn.
Coco|en|2017|105|8.4|Animation,Family,Fantasy|jiohotstar|1|A boy crosses into the Land of the Dead to find his family's story.
Spider-Man: Into the Spider-Verse|en|2018|117|8.4|Animation,Action,Family|netflix|1|A Brooklyn teenager learns that anyone can wear the mask.
The Conjuring|en|2013|112|7.5|Horror,Thriller,Mystery|netflix|0|Paranormal investigators help a family terrorised in their farmhouse.
Parasite|ko|2019|132|8.5|Thriller,Drama,Comedy|prime|0|A poor family slips, one by one, into a rich household.
Train to Busan|ko|2016|118|7.6|Horror,Action,Thriller|prime|0|A zombie outbreak hits a speeding train.
`.trim().split("\n").map(line => {
  const [title, lang, year, runtime, rating, genres, provider, kid, overview] = line.split("|");
  return { title, lang, year:+year, runtime:+runtime, rating:+rating, genres:genres.split(","), providers:[provider], kid:kid==="1", overview };
});
