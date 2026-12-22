export type Dringlichkeit = "hoch" | "mittel" | "niedrig";

/** Genau diese Felder liefert /api/analyze an die Oberfläche. */
export interface BriefAnalyse {
  absender: string;
  betreff: string;
  /** Immer 3 Sätze: Was wollen die? Was muss ich tun? Was passiert sonst? */
  zusammenfassung: string[];
  dringlichkeit: Dringlichkeit;
  /** YYYY-MM-DD */
  fristDatum: string | null;
  fristErklaerung: string;
  handlungsbedarf: boolean;
  antwortEntwurf: string;
}

export interface AnalyseFehler {
  fehler: string;
  code: string;
}
