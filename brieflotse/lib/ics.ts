import { plusTage } from "./frist.ts";
import type { BriefAnalyse } from "./types.ts";

const maskiere = (s: string) =>
  s.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");

/** RFC 5545: Zeilen dürfen höchstens 75 Bytes lang sein. */
function falte(zeile: string): string {
  const enc = new TextEncoder();
  const teile: string[] = [];
  let akt = "", bytes = 0;
  for (const z of zeile) {
    const n = enc.encode(z).length;
    if (bytes + n > 73) {
      teile.push(akt);
      akt = "";
      bytes = 0;
    }
    akt += z;
    bytes += n;
  }
  teile.push(akt);
  return teile.join("\r\n ");
}

const erinnerung = (vorher: string, text: string) => [
  "BEGIN:VALARM", "ACTION:DISPLAY", `TRIGGER:${vorher}`, `DESCRIPTION:${maskiere(text)}`, "END:VALARM",
];

export function erstelleIcs(a: BriefAnalyse, jetzt = new Date()): string {
  if (!a.fristDatum) throw new Error("Ohne Frist gibt es keinen Kalendereintrag");
  const kompakt = (s: string) => s.replace(/-/g, "");
  const stempel = jetzt.toISOString().replace(/[-:]|\.\d{3}/g, "");
  const titel = `Frist: ${a.absender}`;
  return [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//BriefLotse//DE", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${stempel}-${kompakt(a.fristDatum)}@brieflotse`,
    `DTSTAMP:${stempel}`,
    `DTSTART;VALUE=DATE:${kompakt(a.fristDatum)}`,
    `DTEND;VALUE=DATE:${kompakt(plusTage(a.fristDatum, 1))}`,
    `SUMMARY:${maskiere(titel)}`,
    `DESCRIPTION:${maskiere(`${a.betreff}\n\n${a.fristErklaerung}\n\nBerechnet von BriefLotse. Bitte prüfe das Datum im Brief.`)}`,
    "TRANSP:TRANSPARENT",
    // 9 Uhr morgens: 7 Tage und 1 Tag vorher
    ...erinnerung("-P6DT15H", `In 7 Tagen: ${titel}`),
    ...erinnerung("-PT15H", `Morgen: ${titel}`),
    "END:VEVENT", "END:VCALENDAR",
  ].map(falte).join("\r\n") + "\r\n";
}
