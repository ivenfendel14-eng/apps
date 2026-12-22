import type { RezeptAntwort } from "./typen";

/** Fertiger Beispiel-Kühlschrank. Läuft ohne API-Key und ohne Internet. */
export const BEISPIEL: RezeptAntwort = {
  erkannteZutaten: [
    "Eier",
    "Nudeln",
    "Tomaten",
    "Käse",
    "Reis",
    "Zwiebeln",
    "Sahne",
    "Paprika",
    "Kartoffeln",
    "Spinat",
    "Knoblauch",
    "Karotten",
  ],
  rezepte: [
    {
      titel: "Cremige Tomaten-Spinat-Nudeln",
      zubereitungszeitMinuten: 20,
      schwierigkeit: "Kinderleicht",
      verwendeteZutaten: ["Nudeln", "Tomaten", "Spinat", "Sahne", "Knoblauch", "Käse"],
      schritte: [
        "250 g Nudeln in Salzwasser nach Packung kochen, etwa 10 Minuten. Vor dem Abgießen eine Tasse Nudelwasser aufheben.",
        "2 Knoblauchzehen fein hacken und 1 Minute in etwas Öl anbraten. Sie sollen duften, nicht braun werden.",
        "4 Tomaten würfeln, dazugeben und 5 Minuten köcheln lassen, bis sie zerfallen.",
        "100 ml Sahne und 2 Handvoll Spinat einrühren, bis der Spinat zusammenfällt. Mit Salz und Pfeffer würzen.",
        "Nudeln und einen Schuss Nudelwasser unterheben. Geriebenen Käse darüberstreuen.",
      ],
      profiTipp: "Die Stärke im Nudelwasser macht die Soße sämig. So klebt sie richtig an den Nudeln.",
    },
    {
      titel: "Kartoffel-Paprika-Tortilla",
      zubereitungszeitMinuten: 35,
      schwierigkeit: "Machbar",
      verwendeteZutaten: ["Kartoffeln", "Eier", "Paprika", "Zwiebeln"],
      schritte: [
        "500 g Kartoffeln schälen und in dünne Scheiben schneiden. 1 Paprika und 1 Zwiebel klein würfeln.",
        "Kartoffeln in 3 EL Öl bei mittlerer Hitze 15 Minuten weich braten. Ab und zu wenden.",
        "Paprika und Zwiebel dazugeben und 5 Minuten mitbraten.",
        "5 Eier mit Salz und Pfeffer verquirlen und darübergießen. Mit Deckel 8 Minuten bei kleiner Hitze stocken lassen.",
        "Mit einem großen Teller wenden und 3 Minuten fertig braten, bis das Ei in der Mitte fest ist.",
      ],
      profiTipp: "Lass die Tortilla 5 Minuten ruhen. Dann fällt sie beim Schneiden nicht auseinander.",
    },
    {
      titel: "Gebratener Reis mit Ei und Gemüse",
      zubereitungszeitMinuten: 30,
      schwierigkeit: "Kinderleicht",
      verwendeteZutaten: ["Reis", "Eier", "Karotten", "Paprika", "Zwiebeln", "Knoblauch"],
      schritte: [
        "200 g Reis nach Packung kochen, etwa 12 Minuten. Danach flach auf einem Teller ausdampfen lassen.",
        "2 Karotten, 1 Paprika, 1 Zwiebel und 1 Knoblauchzehe klein schneiden.",
        "Das Gemüse in 2 EL Öl bei starker Hitze 5 Minuten braten. Es darf noch etwas Biss haben.",
        "Gemüse zur Seite schieben. 3 Eier in die freie Stelle geben und rühren, bis sie fest sind.",
        "Reis dazugeben und 4 Minuten kräftig braten. Mit Salz und Pfeffer abschmecken.",
      ],
      profiTipp: "Den Reis erst kurz liegen lassen und dann rühren. So bekommt er knusprige Stellen.",
    },
  ],
};
