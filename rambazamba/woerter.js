// Begriffe für Impostor, Stirnraten und Tabu-Blitz.
// Stufen: f = Familie, s = Standard, w = Wild. Karten mit | trennen, Felder mit /
const KATEGORIEN = {
  alltag: 'Alltag & Gegenstände', essen: 'Essen & Trinken', film: 'Filme & Serien',
  musik: 'Musik & Stars', sport: 'Sport & Games', tiere: 'Tiere & Natur',
  orte: 'Orte & Reisen', schule: 'Schule & Beruf', party: 'Party & Feiern', wild: 'Wild & Verrückt'
};

// Wort / ähnliches Wort für den Impostor
const IMPOSTOR = {
  f: {
    alltag: 'Regenschirm/Sonnenschirm|Zahnbürste/Haarbürste|Sofa/Bett|Rucksack/Koffer|Kerze/Taschenlampe|Schere/Messer|Fahrrad/Roller|Decke/Kissen',
    essen: 'Pizza/Flammkuchen|Pommes/Kartoffelchips|Erdbeere/Himbeere|Pfannkuchen/Waffel|Apfelsaft/Orangensaft|Nudeln/Reis|Honig/Marmelade|Brezel/Brötchen|Kakao/Milch',
    film: 'Kino/Theater|Zeichentrickfilm/Puppentheater|Prinzessin/Königin|Zauberer/Hexe|Superheld/Polizist|Pirat/Ritter|Drache/Dinosaurier|Popcorn/Nachos|Fernseher/Tablet',
    musik: 'Gitarre/Geige|Klavier/Orgel|Trommel/Tamburin|Flöte/Trompete|Kinderlied/Schlaflied|Sängerin/Tänzerin|Konzert/Musical|Mikrofon/Lautsprecher|Chor/Orchester',
    sport: 'Fußball/Handball|Schwimmen/Tauchen|Trampolin/Hüpfburg|Schach/Dame|Tischtennis/Tennis|Memory/Puzzle|Skifahren/Schlittenfahren|Verstecken/Fangen|Medaille/Pokal',
    tiere: 'Hund/Wolf|Katze/Tiger|Delfin/Hai|Biene/Wespe|Frosch/Kröte|Pferd/Esel|Schmetterling/Libelle|Regenbogen/Nordlicht|Hamster/Meerschweinchen',
    orte: 'Strand/Freibad|Zoo/Bauernhof|Flugzeug/Hubschrauber|Berg/Hügel|Spielplatz/Freizeitpark|Zelt/Wohnwagen|Burg/Schloss|Bahnhof/Flughafen|Insel/Halbinsel',
    schule: 'Lehrer/Trainer|Kreide/Buntstift|Pause/Ferien|Feuerwehrmann/Sanitäter|Bäcker/Konditor|Schultasche/Turnbeutel|Zahnarzt/Tierarzt|Bibliothek/Buchhandlung|Hausaufgaben/Vokabeln',
    party: 'Geburtstag/Hochzeit|Luftballon/Seifenblase|Weihnachten/Nikolaus|Osterei/Überraschungsei|Fasching/Halloween|Torte/Muffin|Geschenk/Gutschein|Feuerwerk/Lagerfeuer|Einladung/Postkarte'
  },
  s: {
    alltag: 'Ladekabel/Kopfhörer|Wecker/Handywecker|Deo/Parfüm|Spiegel/Selfiekamera|Waschmaschine/Spülmaschine|Mülltonne/Altkleidercontainer|Fahrstuhl/Rolltreppe|Powerbank/Steckdose',
    essen: 'Döner/Dürüm|Energydrink/Eistee|Sushi/Sashimi|Currywurst/Bratwurst|Bubble Tea/Milchshake|Burger/Sandwich|Lasagne/Moussaka|Ketchup/Mayonnaise|Proteinriegel/Müsliriegel',
    film: 'Netflix/YouTube|Horrorfilm/Thriller|Staffelfinale/Trailer|Reality-Show/Castingshow|Bösewicht/Antiheld|Spoiler/Plot Twist|Zombie/Vampir|Anime/Manga|Untertitel/Synchronisation',
    musik: 'Festival/Open-Air-Kino|Playlist/Album|DJ/Rapper|Karaoke/Playback|Ohrwurm/Klingelton|Bass/Schlagzeug|Backstage/VIP-Bereich|Schallplatte/Kassette|Zugabe/Vorband',
    sport: 'Fitnessstudio/Kletterhalle|Bankdrücken/Liegestütze|Minecraft/Roblox|Bowling/Kegeln|Boxen/Ringen|Controller/Tastatur|Elfmeter/Freistoß|Skateboard/Longboard|Poker/Uno',
    tiere: 'Spinne/Skorpion|Waschbär/Fuchs|Faultier/Koala|Gewitter/Hagel|Kaktus/Sukkulente|Mücke/Zecke|Möwe/Taube|Vulkan/Geysir|Alpaka/Lama',
    orte: 'Berlin/Hamburg|Ikea/Baumarkt|Tankstelle/Raststätte|Hostel/Jugendherberge|Escape Room/Lasertag|Einkaufszentrum/Flohmarkt|Mallorca/Ibiza|Sauna/Whirlpool|Stau/Baustelle',
    schule: 'Klausur/mündliche Prüfung|Spickzettel/Karteikarte|Praktikum/Nebenjob|Klassenfahrt/Wandertag|Abitur/Führerschein|Bewerbung/Vorstellungsgespräch|Referat/Gruppenarbeit|Homeoffice/Onlineunterricht|Nachsitzen/Verweis',
    party: 'Hausparty/Klubabend|WhatsApp-Gruppe/Discord-Server|Silvester/Neujahr|Abiball/Tanzkurs|Pyjamaparty/Filmabend|Mottoparty/Kostümfest|Fotobox/Passbildautomat|Discokugel/Lichterkette|Türsteher/Garderobe'
  },
  w: {
    alltag: 'Steuererklärung/Kontoauszug|Schufa/Bußgeld|Dachboden/Keller|Überwachungskamera/Babyfon|Duftkerze/Räucherstäbchen|Ersatzschlüssel/Dietrich|Pfandflasche/Kleingeld|Thermostat/Rauchmelder',
    essen: 'Surströmming/Harzer Käse|Chili/Wasabi|Froschschenkel/Weinbergschnecken|Trüffel/Kaviar|Insektenburger/Tofuburger|Rosenkohl/Brokkoli|Lakritz/Hustenbonbon|Mitternachtssnack/Henkersmahlzeit',
    film: 'True Crime/Krimi|Stuntman/Schauspieler|Zeitreise/Paralleluniversum|Serienkiller/Auftragskiller|Exorzist/Geisterjäger|Bankraub/Juwelenraub|Fanfiction/Drehbuch|Oscar/Goldene Himbeere',
    musik: 'Heavy Metal/Hardrock|Diss-Track/Battle-Rap|Stagediving/Moshpit|Autotune/Beatboxen|Fanclub/Paparazzi|One-Hit-Wonder/Coverband|Techno/Schranz|Stimmbruch/Heiserkeit',
    sport: 'Bungee-Jumping/Fallschirmspringen|Marathon/Triathlon|Speedrun/Highscore|Cheatcode/Glitch|Rote Karte/Videobeweis|Käfigkampf/Wrestling|Doping/Schwalbe|Eisbaden/Wechseldusche',
    tiere: 'Nacktmull/Maulwurf|Piranha/Barrakuda|Treibsand/Moor|Komodowaran/Krokodil|Tsunami/Erdbeben|Vogelspinne/Tausendfüßler|Stinktier/Marder|Schwarzes Loch/Supernova',
    orte: 'Bermudadreieck/Area 51|Geisterstadt/Friedhof|Tschernobyl/Pompeji|Alcatraz/Hochsicherheitsgefängnis|Spukhaus/Katakomben|Mount Everest/Mariannengraben|Casino/Rennbahn|Autobahnklo/Dixi-Klo',
    schule: 'Kündigung/Beförderung|Bestatter/Totengräber|Doppelagent/Privatdetektiv|Burnout/Montag|Gehaltserhöhung/Lottogewinn|Schulverweis/Ehrenrunde|Bombenentschärfer/Dachdecker|Chef/Schwiegermutter',
    party: 'Junggesellenabschied/Polterabend|Blind Date/Speed-Dating|Polizeikontrolle/Türkontrolle|Gedächtnislücke/Déjà-vu|Fremdschämen/Lampenfieber|Exfreund/Erzfeind|Heiratsantrag/Kniefall|Afterparty/Brunch',
    wild: 'Mutprobe/Wette|Tattoo/Piercing|Ghosting/Korb|Verschwörungstheorie/Gerücht|Voodoo-Puppe/Vogelscheuche|Lügendetektor/Verhör|Doppelleben/Zweithandy|Weltuntergang/Alien-Invasion'
  }
};

const STIRN = {
  f: {
    alltag: 'Staubsauger|Klopapier|Gießkanne|Briefkasten|Zahnpasta|Kuckucksuhr|Wäscheleine|Badewanne',
    essen: 'Spaghetti|Wassermelone|Zuckerwatte|Spiegelei|Banane|Eis am Stiel|Fischstäbchen|Gummibärchen|Zwiebel',
    film: 'Die Eiskönigin|Findet Nemo|Der König der Löwen|Pippi Langstrumpf|Die Sendung mit der Maus|Das Dschungelbuch|Schneewittchen|Biene Maja|Paddington',
    musik: 'Alle meine Entchen|Schlagzeug|Triangel|Mozart|Dudelsack|Dirigent|Luftgitarre|Blockflöte|Stille Nacht',
    sport: 'Seilspringen|Torwart|Mensch ärgere dich nicht|Eiskunstlauf|Purzelbaum|Minigolf|Reiten|Sackhüpfen|Schiedsrichter',
    tiere: 'Pinguin|Giraffe|Elefant|Känguru|Schildkröte|Affe|Krokodil|Schnecke|Sonnenblume',
    orte: 'Nordpol|Eiffelturm|Leuchtturm|Achterbahn|Wüste|Bauernhof|Raumstation|Wasserrutsche|Pyramide',
    schule: 'Astronaut|Clown|Müllabfuhr|Friseur|Pilot|Radiergummi|Schulbus|Sportunterricht|Gärtner',
    party: 'Weihnachtsmann|Osterhase|Topfschlagen|Schatzsuche|Schneemann|Konfetti|Kerzen auspusten|Laternenumzug|Adventskalender'
  },
  s: {
    alltag: 'Selfie-Stick|Akku leer|WLAN-Passwort|Zahnseide|Saugroboter|Falscher Pullover|Einkaufswagen|Bluetooth-Box',
    essen: 'Döner mit alles|Chicken Nuggets|Ramen|Mikrowellenessen|Avocado|Scharfe Soße|Kaugummi unterm Tisch|All-you-can-eat|Protein-Shake',
    film: 'Harry Potter|Titanic|Star Wars|Stranger Things|Shrek|Der Herr der Ringe|Squid Game|Jurassic Park|Fack ju Göhte',
    musik: 'Taylor Swift|Michael Jackson|Beethoven|Helene Fischer|Elvis Presley|Moonwalk|Eurovision Song Contest|Headbangen|Beatboxen',
    sport: 'Bizeps anspannen|Fortnite|Mario Kart|Sumoringen|Yoga|Klimmzug|Champions League|Pokémon|Muskelkater',
    tiere: 'Chamäleon|Tintenfisch|Mops|Waschbär|Stachelschwein|Sonnenbrand|Tornado|Venusfliegenfalle|Pfau',
    orte: 'Berliner Fernsehturm|Las Vegas|Oktoberfest|Freiheitsstatue|Passkontrolle|Campingplatz|U-Bahn|Schiefer Turm von Pisa|Umkleidekabine',
    schule: 'Influencer|Fahrlehrer|Elternabend|Bundeskanzler|Abschreiben|Busfahrer|Tafeldienst|Detektiv|Chemielabor',
    party: 'Polonaise|Limbo|Selfie mit allen|Karaoke|Flaschendrehen|Kissenschlacht|Zu spät kommen|Tanzfläche|Wunderkerze'
  },
  w: {
    alltag: 'Schlafwandeln|Hexenschuss|Falsche Nummer|Schlüssel vergessen|Schwarzfahren|Sprachnachricht mit 9 Minuten|Klo verstopft|Ikea-Regal ohne Anleitung',
    essen: 'Schärfste Chili der Welt|Lebensmittelvergiftung|Pizza Hawaii|Zunge verbrannt|Letztes Stück klauen|Durian|Gehirnfrost|Hummer knacken',
    film: 'Der Pate|Matrix|Breaking Bad|Der weiße Hai|Frankensteins Monster|Godzilla|King Kong|Fluch der Karibik',
    musik: 'Playback-Panne|Stagediving|Opernsängerin|Freddie Mercury|Rockstar zertrümmert Gitarre|Kreischender Fan|Gangnam Style|Jodeln',
    sport: 'Knockout|Eigentor|Bungee-Sprung|Rage Quit|Breakdance|Marathon Kilometer 40|Parkour|Schwalbe im Strafraum',
    tiere: 'Schwarze Witwe|Blobfisch|Paarungstanz der Vögel|Nacktmull|Brennnessel|Treibsand|Lawine|Hahnenkampf',
    orte: 'Spielcasino|Gefängnisausbruch|Loch Ness|Notlandung|Dixi-Klo|Geisterbahn|Schwarzes Loch|Zollkontrolle',
    schule: 'Geheimagent|Chef imitieren|Bankräuber|Gefeuert werden|Hypnotiseur|Sekundenschlaf im Meeting|Wahrsagerin|Schummeln erwischt',
    party: 'Schlimmster Tanzmove|Heiratsantrag|Bachelorette|Schwiegereltern kennenlernen|Peinliche Rede|Brautstrauß fangen|Nachbar beschwert sich|Türsteher',
    wild: 'Alien-Entführung|Zombie-Apokalypse|Lügendetektor|Herzschmerz|Ex wiedersehen|Im Fahrstuhl stecken|Doppelgänger|Lottogewinn'
  }
};

// Begriff / vier verbotene Wörter
const TABU = {
  f: {
    alltag: 'Kühlschrank/kalt/Küche/Essen/Milch|Schlüssel/Tür/aufschließen/Schloss/Haus|Seife/waschen/Hände/Wasser/sauber|Brille/sehen/Augen/Nase/Gläser|Wecker/aufstehen/klingeln/morgens/Uhr|Besen/fegen/Hexe/Boden/Dreck|Handschuh/Finger/Winter/kalt/warm|Lampe/Licht/hell/Strom/dunkel',
    essen: 'Schokolade/süß/Kakao/braun/Tafel|Käse/Maus/Löcher/Milch/gelb|Suppe/Löffel/heiß/Teller/flüssig|Popcorn/Kino/Mais/süß/salzig|Kartoffel/Pommes/Erde/Püree/schälen|Zitrone/sauer/gelb/Saft/Frucht|Ei/Huhn/Frühstück/Schale/Ostern|Karotte/orange/Hase/Gemüse/Möhre|Lutscher/süß/Stiel/lecken/Bonbon',
    film: 'Schneewittchen/Zwerge/Apfel/Spiegel/sieben|Aschenputtel/Schuh/Ball/Prinz/Tauben|Rotkäppchen/Wolf/Großmutter/Korb/Wald|Cowboy/Pferd/Hut/Lasso/Western|Gespenst/Buh/Bettlaken/spuken/weiß|Meerjungfrau/Fisch/Wasser/Arielle/Flosse|Roboter/Maschine/Metall/Computer/künstlich|Märchen/Es war einmal/Grimm/Prinzessin/vorlesen|Fee/Flügel/Wunsch/Zauberstab/drei',
    musik: 'Trompete/blasen/Instrument/laut/Blech|Tanzen/Musik/bewegen/Schritt/Disco|Radio/hören/Auto/Sender/Nachrichten|Xylofon/Stäbe/schlagen/bunt/Holz|Noten/Linien/lesen/Schlüssel/Zeugnis|Pfeifen/Lippen/Mund/Ton/Schiedsrichter|Harfe/Saiten/Engel/zupfen/groß|Kopfhörer/Ohren/hören/Kabel/leise|Applaus/klatschen/Hände/Publikum/Ende',
    sport: 'Tor/Ball/schießen/Fußball/Netz|Würfel/sechs/Zahlen/Punkte/Spiel|Schwimmbad/Wasser/Becken/tauchen/Chlor|Schaukel/Spielplatz/hin/her/sitzen|Olympia/Ringe/Medaille/Sport/vier|Pferderennen/reiten/schnell/Jockey/wetten|Drachensteigen/Wind/Schnur/Herbst/fliegen|Schlittschuh/Eis/laufen/Kufen/Winter|Joker/Karte/Batman/ersetzen/Spiel',
    tiere: 'Zebra/Streifen/Pferd/schwarz/Afrika|Igel/Stacheln/Herbst/Garten/rollen|Papagei/sprechen/bunt/Vogel/Pirat|Eichhörnchen/Nüsse/Baum/Schwanz/klettern|Kuh/Milch/Wiese/muh/Bauer|Schnee/weiß/Winter/kalt/Flocke|Wal/groß/Meer/Säugetier/blau|Marienkäfer/Punkte/rot/Glück/fliegen|Eule/Nacht/Vogel/weise/Augen',
    orte: 'Zirkus/Clown/Zelt/Manege/Tiere|Museum/Kunst/alt/Bilder/Ausstellung|Wald/Bäume/Tiere/grün/Pilze|Mond/Nacht/Himmel/rund/Astronaut|Brücke/Fluss/Wasser/drüber/Auto|Tunnel/dunkel/durchfahren/Berg/Licht|Hafen/Schiff/Wasser/Hamburg/anlegen|Supermarkt/einkaufen/Kasse/Wagen/Lebensmittel|Iglu/Eis/Schnee/Haus/Inuit',
    schule: 'Lineal/messen/gerade/Zentimeter/Strich|Zeugnis/Noten/Schule/Halbjahr/Lehrer|Briefträger/Post/gelb/Hund/zustellen|Koch/Küche/Essen/Mütze/Restaurant|Tafel/Kreide/schreiben/Lehrer/grün|Polizist/Uniform/Verbrecher/Blaulicht/Streife|Maler/Farbe/Pinsel/Wand/streichen|Schultüte/Einschulung/Süßigkeiten/erste/Klasse|Turnhalle/Sport/Schule/Matte/Geräte',
    party: 'Kostüm/verkleiden/Fasching/anziehen/Karneval|Adventskranz/Kerzen/vier/Weihnachten/Dezember|Pfannkuchen/Berliner/Mehl/Pfanne/Teig|Schultanz/Musik/Kinder/tanzen/Fest|Piñata/schlagen/Süßigkeiten/Mexiko/Augen|Ostern/Hase/Ei/suchen/Frühling|Grillen/Wurst/Kohle/Sommer/Feuer|Zaubershow/Trick/Hut/Kaninchen/Magier|Tombola/Los/gewinnen/ziehen/Preis'
  },
  s: {
    alltag: 'Handy/telefonieren/Apps/Display/Smartphone|Screenshot/Bildschirm/Foto/Handy/speichern|Aufzug/hoch/runter/Treppe/Knopf|Parkplatz/Auto/abstellen/Lücke/Ticket|Jogginghose/bequem/Sport/Sofa/anziehen|Spam/E-Mail/Werbung/Ordner/nervig|Lockenstab/Haare/heiß/glatt/wellig|Fernbedienung/Fernseher/umschalten/Knöpfe/Batterie',
    essen: 'Kebab/Döner/Türkisch/Spieß/Fleisch|Kaffee/wach/Bohnen/Tasse/schwarz|Tiramisu/Italien/Nachtisch/Kakao/Löffelbiskuit|Lieferdienst/bestellen/Pizza/Fahrrad/Essen|Vegetarier/Fleisch/Gemüse/vegan/Tiere|Smoothie/Obst/mixen/gesund/trinken|Knoblauch/Vampir/riechen/Zehe/Atem|Trinkgeld/Kellner/bezahlen/Restaurant/extra|Raclette/Käse/Silvester/Pfännchen/schmelzen',
    film: 'Avatar/blau/Pandora/James Cameron/3D|Spider-Man/Spinne/Netz/Marvel/klettern|Regisseur/Film/Kamera/Action/drehen|Die Simpsons/gelb/Homer/Bart/Springfield|Cliffhanger/Ende/Folge/spannend/Serie|Dracula/Blut/Vampir/Zähne/Transsilvanien|Popcornkino/Blockbuster/Action/Film/Hollywood|Serienmarathon/Folgen/Netflix/schauen/Nacht|Tatort/Sonntag/Mord/Kommissar/ARD',
    musik: 'Spotify/Musik/streamen/App/Playlist|Rap/sprechen/Reim/Beat/Hip-Hop|Autogramm/Unterschrift/Star/Stift/Fan|Refrain/Lied/Strophe/wiederholen/singen|Boyband/Jungs/Gruppe/singen/kreischen|Castingshow/Jury/singen/Bohlen/Talent|Vinyl/Schallplatte/schwarz/Nadel/drehen|Festivalbändchen/Handgelenk/Eintritt/Armband/Stoff|Soundcheck/Bühne/testen/Konzert/Mikrofon',
    sport: 'Hantel/Gewicht/heben/Muskeln/Fitnessstudio|Abseits/Fußball/Regel/Stürmer/Linie|Strike/Bowling/zehn/Kugel/alle|Level/Spiel/nächstes/schwer/aufsteigen|Tour de France/Fahrrad/gelb/Trikot/Berge|Schachmatt/König/Spiel/Ende/Dame|Lag/Internet/langsam/ruckeln/Ping|Basketball/Korb/werfen/dribbeln/NBA|Aufwärmen/Sport/dehnen/vorher/Muskeln',
    tiere: 'Dachs/Tier/Streifen/Bau/schwarz|Ebbe/Flut/Meer/Wasser/Mond|Qualle/Meer/brennen/glibberig/Tentakel|Allergie/niesen/Pollen/Nase/Heuschnupfen|Winterschlaf/Bär/Igel/kalt/schlafen|Erdbeben/wackeln/Richter/Boden/Stärke|Ameise/klein/Haufen/fleißig/krabbeln|Photosynthese/Pflanze/Licht/Bio/Sauerstoff|Schlange/Gift/zischen/lang/beißen',
    orte: 'Brandenburger Tor/Berlin/Quadriga/Pariser Platz/Säulen|Kreuzfahrt/Schiff/Meer/Urlaub/Aida|Autobahn/schnell/Auto/Stau/fahren|Airbnb/Wohnung/mieten/Urlaub/App|Reisepass/Ausweis/Grenze/Flughafen/Foto|Äquator/Erde/Mitte/heiß/Linie|Dschungel/Affen/Bäume/Tarzan/Regenwald|Jetlag/Flugzeug/müde/Zeitzone/Schlaf|Venedig/Gondel/Wasser/Italien/Kanal',
    schule: 'Vertretungsstunde/Lehrer/krank/Ausfall/Ersatz|Mathe/rechnen/Zahlen/Fach/Formel|Ausbildung/Lehre/Beruf/drei/Azubi|Abschlussball/tanzen/Kleid/Schule/Anzug|Klassenclown/lustig/Schule/Witze/Schüler|Überstunden/Arbeit/länger/Chef/Feierabend|Mensa/Essen/Schule/Kantine/Uni|Lebenslauf/Bewerbung/Foto/tabellarisch/Job|Blaumachen/schwänzen/Schule/fehlen/krank',
    party: 'Mitternacht/zwölf/Uhr/Nacht/Silvester|Selfie/Foto/selbst/Handy/Gesicht|Gästeliste/Name/Eingang/Party/eingeladen|Pizzaschneider/Rad/Pizza/teilen/Messer|Disco/tanzen/Kugel/Musik/Club|Überraschungsparty/Geburtstag/geheim/verstecken/rufen|Ohrstöpsel/laut/Ohren/schlafen/Lärm|DJ/Musik/auflegen/Platten/Mischpult|Gastgeber/einladen/Party/Zuhause/Gäste'
  },
  w: {
    alltag: 'Mahnung/Rechnung/bezahlen/Brief/Gebühr|Schimmel/Wand/feucht/Pferd/grün|Nervenzusammenbruch/weinen/Stress/ausrasten/zu viel|Schnäppchen/billig/Angebot/Rabatt/sparen|Versicherung/Schaden/Vertrag/Allianz/monatlich|Karma/Schicksal/gut/schlecht/zurückkommen|Umzug/Wohnung/Kartons/neu/Freunde|Fettnäpfchen/treten/peinlich/Fehler/sagen',
    essen: 'Fast Food/schnell/Burger/ungesund/Pommes|Kannibale/Mensch/essen/Fleisch/Insel|Henkersmahlzeit/letzte/Essen/Tod/Wunsch|Foodporn/Foto/Essen/Instagram/lecker|Verfallsdatum/abgelaufen/haltbar/Lebensmittel/schlecht|Restaurantkritiker/Essen/testen/Sterne/schreiben|Molekularküche/Stickstoff/Schaum/Labor/Restaurant|Brechreiz/übel/Magen/Mund/schlecht',
    film: 'Inception/Traum/DiCaprio/Kreisel/schlafen|Leiche/tot/Mord/Körper/Krimi|Das Schweigen der Lämmer/Hannibal/Lecter/Clarice/Tiere|Casablanca/Ingrid Bergman/Marokko/Kleines/schwarz-weiß|Stummfilm/Chaplin/leise/Ton/schwarz-weiß|Happy End/Schluss/gut/Film/glücklich|Method Acting/Schauspieler/Rolle/extrem/bleiben|Vierte Wand/Zuschauer/Theater/durchbrechen/ansprechen',
    musik: 'Punk/Irokese/laut/Anarchie/Toten Hosen|Tinnitus/Ohr/piepen/laut/Ton|Woodstock/Festival/Hippies/1969/USA|Pyrotechnik/Feuer/Bühne/Rammstein/Rauch|Schlager/deutsch/singen/Ballermann/Herz|Falsett/hoch/Stimme/singen/Mann|Ghostwriter/schreiben/heimlich/Text/anderer|Plattenvertrag/Musiker/Label/unterschreiben/Firma',
    sport: 'Adrenalin/Hormon/Angst/Kick/Körper|Schiedsrichterbeleidigung/schimpfen/Karte/Pfeife/Spieler|Steroide/Doping/Muskeln/Spritze/verboten|Freeclimbing/klettern/Seil/Berg/ohne|Videobeweis/Schiedsrichter/Monitor/Zeitlupe/Fußball|Hooligan/Fußball/Gewalt/Fan/Prügelei|Endgegner/Boss/Spiel/schwer/letzter|Sudden Death/Tor/Verlängerung/sofort/Ende',
    tiere: 'Evolution/Darwin/Affe/Entwicklung/Anpassung|Parasit/Wirt/leben/Zecke/Bandwurm|Gottesanbeterin/Insekt/Männchen/fressen/grün|Aasgeier/Vogel/tot/kreisen/fressen|Urknall/Universum/Anfang/Explosion/Theorie|Tollwut/Fuchs/Schaum/beißen/Krankheit|Apokalypse/Ende/Welt/Untergang/Zombie|Schwarmintelligenz/Gruppe/klug/Fische/zusammen',
    orte: 'Atlantis/Stadt/versunken/Meer/Sage|Darknet/Internet/illegal/geheim/Tor|Gefängnis/Zelle/Gitter/Verbrecher/sitzen|Friedhof/Grab/tot/Stein/beerdigen|Bunker/Krieg/Schutz/Beton/unterirdisch|Fegefeuer/Himmel/Hölle/Sünde/Kirche|Notaufnahme/Krankenhaus/dringend/Arzt/warten|Transsilvanien/Dracula/Rumänien/Vampir/Schloss',
    schule: 'Schweigepflicht/Arzt/Anwalt/sagen/geheim|Mobbing/ärgern/Schule/ausgrenzen/Opfer|Vitamin B/Beziehungen/kennen/Job/Kontakte|Midlife-Crisis/Alter/vierzig/Sportwagen/Mann|Hochstapler/lügen/angeben/Betrüger/falsch|Schwarzarbeit/Steuer/illegal/Job/bar|Prokrastination/aufschieben/später/faul/morgen|Fristlos/kündigen/sofort/Chef/Job',
    party: 'Eifersucht/Liebe/Partner/neidisch/anderer|Filmkuss/Lippen/Paar/Romantik/Szene|Trauzeuge/Hochzeit/Ringe/bester/Freund|Friendzone/Freunde/verliebt/nur/Korb|Katzenjammer/Tier/traurig/danach/heulen|Fremdflirten/Augen/Partner/treu/anbaggern|Stimmungskiller/Laune/verderben/Spaß/langweilig|Tanzverbot/Feiertag/Karfreitag/Musik/dürfen',
    wild: 'Verschwörung/geheim/Theorie/Aluhut/glauben|Notlüge/Wahrheit/sagen/klein/höflich|Erpressung/Geld/drohen/Geheimnis/zwingen|Seelenverwandte/Liebe/Partner/gleich/bestimmt|Plan B/Alternative/erster/klappt/Buchstabe|Poltergeist/spuken/laut/Haus/Gespenst|Schadenfreude/lachen/Pech/andere/Missgeschick|Galgenhumor/Witz/Tod/schwarz/lachen'
  }
};
