import { berechneFrist, formatDatum, heuteIso, plusTage } from "./frist.ts";
import type { BriefAnalyse } from "./types.ts";

/** Erfundener Beispiel-Bescheid. Die Daten passen sich an den heutigen Tag an. */
export function demoAnalyse(heute = heuteIso()): BriefAnalyse {
  const briefDatum = plusTage(heute, -12);
  const frist = berechneFrist({
    briefDatum, start: "bescheid_post", anzahl: 1, einheit: "monate", steuerbescheid: false,
  })!;
  return {
    absender: "ARD ZDF Deutschlandradio Beitragsservice",
    betreff: "Rundfunkbeitrag: Bescheid über 63,08 Euro",
    zusammenfassung: [
      "Der Beitragsservice will 63,08 Euro von dir: 55,08 Euro Beitrag für drei Monate und 8 Euro Zuschlag, weil du zu spät dran bist.",
      "Bezahle den Betrag oder lege schriftlich Widerspruch ein, zum Beispiel wenn in deiner Wohnung schon jemand zahlt.",
      "Wenn du nichts tust, gilt der Bescheid endgültig und das Geld kann zwangsweise eingetrieben werden.",
    ],
    dringlichkeit: "mittel",
    fristDatum: frist.datum,
    fristErklaerung: `Stichtag für: Widerspruch. ${frist.erklaerung}`,
    handlungsbedarf: true,
    antwortEntwurf: `[Dein Name]
[Deine Straße und Hausnummer]
[PLZ und Ort]

ARD ZDF Deutschlandradio
Beitragsservice
50656 Köln

[Ort], ${formatDatum(heute)}

Betreff: Widerspruch gegen den Festsetzungsbescheid vom ${formatDatum(briefDatum)}, Beitragsnummer [Aktenzeichen]

Sehr geehrte Damen und Herren,

gegen den oben genannten Festsetzungsbescheid lege ich hiermit fristgerecht Widerspruch ein.

Für meine Wohnung wird der Rundfunkbeitrag bereits von einer anderen Person gezahlt. Das Beitragskonto läuft auf den Namen [Name der Person] unter der Beitragsnummer [Beitragsnummer der Person]. Pro Wohnung ist nur ein Beitrag zu zahlen.

Ich bitte Sie, den Bescheid aufzuheben und mein Beitragskonto abzumelden. Bitte setzen Sie die Vollziehung des Bescheids aus, bis über meinen Widerspruch entschieden ist.

Bitte bestätigen Sie mir den Eingang dieses Schreibens schriftlich.

Mit freundlichen Grüßen

[Dein Name]`,
  };
}
