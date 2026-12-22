export type Zeit = "10" | "20" | "egal";
export type Ernaehrung = "alles" | "vegetarisch" | "vegan";
export type Schwierigkeit = "Kinderleicht" | "Machbar";

export interface Rezept {
  titel: string;
  zubereitungszeitMinuten: number;
  schwierigkeit: Schwierigkeit;
  verwendeteZutaten: string[];
  schritte: string[];
  profiTipp: string;
}

export interface RezeptAntwort {
  erkannteZutaten: string[];
  rezepte: Rezept[];
}

export interface RezeptAnfrage {
  /** Bild als Base64, ohne "data:"-Vorspann */
  bild?: { mediaType: "image/jpeg" | "image/png" | "image/webp"; daten: string };
  zutaten: string[];
  zeit: Zeit;
  ernaehrung: Ernaehrung;
}

export interface Filter {
  zeit: Zeit;
  ernaehrung: Ernaehrung;
}
