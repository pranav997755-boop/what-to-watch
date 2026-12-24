// Starter titles for the added languages. No rating or streaming app is recorded,
// because none was checked. Columns: title | language | year | genres | kid safe | type | Wikipedia article
DEMO.push(...`
The Raid|id|2011|Action,Thriller|0|movie|The Raid (2011 film)
The Raid 2|id|2014|Action,Crime|0|movie|The Raid 2
Satan's Slaves|id|2017|Horror,Mystery|0|movie|Satan's Slaves (2017 film)
Impetigore|id|2019|Horror,Thriller|0|movie|
Marlina the Murderer in Four Acts|id|2017|Drama,Thriller|0|movie|
Laskar Pelangi|id|2008|Drama,Family|1|movie|Laskar Pelangi (film)
Gundala|id|2019|Action,Fantasy|0|movie|Gundala (film)
Cigarette Girl|id|2023|Romance,Drama|0|series|Cigarette Girl (TV series)
Seven Samurai|ja|1954|Action,Drama,Adventure|0|movie|
Shoplifters|ja|2018|Drama,Crime|0|movie|Shoplifters (film)
Drive My Car|ja|2021|Drama|0|movie|Drive My Car (film)
Departures|ja|2008|Drama|0|movie|Departures (2008 film)
Crouching Tiger, Hidden Dragon|zh|2000|Action,Romance,Adventure|0|movie|
Kung Fu Hustle|zh|2004|Action,Comedy|0|movie|
Infernal Affairs|zh|2002|Crime,Thriller|0|movie|
Better Days|zh|2019|Drama,Romance,Crime|0|movie|Better Days (2019 film)
Bad Genius|th|2017|Thriller,Crime|0|movie|Bad Genius
Shutter|th|2004|Horror,Mystery|0|movie|Shutter (2004 film)
How to Make Millions Before Grandma Dies|th|2024|Drama,Comedy,Family|0|movie|
Pan's Labyrinth|es|2006|Fantasy,Drama|0|movie|
The Secret in Their Eyes|es|2009|Mystery,Thriller,Romance|0|movie|
The Platform|es|2019|Horror,Sci-Fi,Thriller|0|movie|The Platform (film)
Money Heist|es|2017|Crime,Thriller,Action|0|series|
Amélie|fr|2001|Romance,Comedy|0|movie|
The Intouchables|fr|2011|Comedy,Drama|0|movie|
Lupin|fr|2021|Crime,Mystery,Thriller|0|series|Lupin (French TV series)
Dark|de|2017|Sci-Fi,Mystery,Thriller|0|series|Dark (TV series)
The Lives of Others|de|2006|Drama,Thriller|0|movie|
Downfall|de|2004|Drama|0|movie|Downfall (2004 film)
Life Is Beautiful|it|1997|Comedy,Drama,Romance|0|movie|
Cinema Paradiso|it|1988|Drama,Romance|0|movie|
City of God|pt|2002|Crime,Drama|0|movie|City of God (2002 film)
Miracle in Cell No. 7|tr|2019|Drama,Family|0|movie|7. Koğuştaki Mucize
Winter Sleep|tr|2014|Drama|0|movie|Winter Sleep (film)
A Separation|fa|2011|Drama|0|movie|
Children of Heaven|fa|1997|Drama,Family|1|movie|The Children of Heaven
Capernaum|ar|2018|Drama|0|movie|Capernaum (film)
Hellaro|gu|2019|Drama|0|movie|
Chhello Divas|gu|2015|Comedy,Drama|0|movie|Chhello Divas
Kevi Rite Jaish|gu|2012|Comedy|0|movie|Kevi Rite Jaish
Village Rockstars|as|2017|Drama,Family|1|movie|
Kothanodi|as|2015|Fantasy,Drama|0|movie|
`.trim().split("\n").map(line => {
  const [title, lang, year, genres, kid, type, wiki] = line.split("|");
  return { title, lang, year:+year, genres:genres.split(","), wiki, type, runtime:0, rating:0, providers:[], kid:kid === "1", gem:false, overview:"", sources:[] };
}));
