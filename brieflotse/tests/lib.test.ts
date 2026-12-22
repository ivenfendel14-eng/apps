import assert from "node:assert/strict";
import { test } from "node:test";
import { findePlatzhalter, zerlegeBrief } from "../lib/brief.ts";
import { demoAnalyse } from "../lib/demo.ts";
import { berechneFrist, istDatum, istFeiertag, plusMonate, waehleFrist } from "../lib/frist.ts";
import { erstelleIcs } from "../lib/ics.ts";
import { zuAnalyse, type KiAntwort } from "../lib/schema.ts";

const bescheid = (briefDatum: string, steuerbescheid = false) =>
  berechneFrist({ briefDatum, start: "bescheid_post", anzahl: 1, einheit: "monate", steuerbescheid })?.datum;

test("Steuerbescheid: vierter Tag am Sonntag rückt auf Montag", () => {
  assert.equal(bescheid("2025-03-05", true), "2025-04-10");
});
test("anderer Bescheid: vorsichtig ohne Verschiebung am Anfang", () => {
  assert.equal(bescheid("2025-03-05"), "2025-04-09");
});
test("vor 2025 galten drei Tage", () => assert.equal(bescheid("2024-06-04", true), "2024-07-08"));
test("Ende am Wochenende rückt weiter", () => assert.equal(bescheid("2026-12-05"), "2027-01-11"));
test("Monatsende wird gekürzt", () => {
  assert.equal(plusMonate("2027-01-31", 1), "2027-02-28");
  assert.equal(plusMonate("2028-01-31", 1), "2028-02-29");
});
test("bundesweite Feiertage", () => {
  for (const d of ["2026-04-03", "2026-04-06", "2026-05-14", "2026-05-25", "2027-03-26"]) assert.ok(istFeiertag(d), d);
  assert.ok(!istFeiertag("2026-06-04"));
});
test("Mieterhöhung: Ende des zweiten Monats danach", () => {
  assert.equal(berechneFrist({ briefDatum: "2026-01-15", start: "zugang", anzahl: 2, einheit: "monatsende", steuerbescheid: false })?.datum, "2026-03-31");
});
test("falsche Daten werden erkannt", () => {
  assert.ok(!istDatum("2026-02-30"));
  assert.equal(bescheid("2026-02-30"), undefined);
});
test("nächste offene Frist gewinnt", () => {
  const k = (datum: string) => ({ datum, wofuer: "X", erklaerung: "" });
  assert.equal(waehleFrist([k("2026-02-01"), k("2026-01-05")], "2026-01-10")?.datum, "2026-02-01");
  assert.equal(waehleFrist([k("2026-01-01"), k("2026-01-05")], "2026-01-10")?.datum, "2026-01-05");
});

const ki: KiAntwort = {
  lesbar: true, absender: "Finanzamt", betreff: "Bescheid", wasWollenDie: "a", wasMussIchTun: "b", wasPassiertSonst: "c",
  dringlichkeit: "mittel", briefDatum: null, festesFristDatum: null, festeFristWofuer: "", fristStart: "bescheid_post",
  fristAnzahl: 1, fristEinheit: "monate", fristWofuer: "Einspruch", steuerbescheid: true, handlungsbedarf: true, antwortEntwurf: "x",
};
test("fehlendes Briefdatum wird offen gesagt", () => {
  const a = zuAnalyse(ki, "2026-01-10");
  assert.equal(a.fristDatum, null);
  assert.match(a.fristErklaerung, /Briefdatum nicht sicher/);
});
test("knappe Frist macht den Brief dringend, Felder sind genau die vereinbarten", () => {
  const a = zuAnalyse({ ...ki, festesFristDatum: "2026-01-14" }, "2026-01-10");
  assert.equal(a.dringlichkeit, "hoch");
  assert.equal(a.zusammenfassung.length, 3);
  assert.deepEqual(Object.keys(a).sort(), ["absender", "antwortEntwurf", "betreff", "dringlichkeit", "fristDatum", "fristErklaerung", "handlungsbedarf", "zusammenfassung"]);
});

test("Demo-Brief lässt sich zerlegen", () => {
  const t = zerlegeBrief(demoAnalyse("2026-12-22").antwortEntwurf)!;
  assert.equal(t.absender.length, 3);
  assert.equal(t.empfaenger[2], "50656 Köln");
  assert.equal(t.datum, "[Ort], 22.12.2026");
  assert.match(t.betreff, /^Widerspruch/);
  assert.match(t.text, /^Sehr geehrte/);
  assert.equal(zerlegeBrief("Nur ein Satz."), null);
});
test("Platzhalter ohne Doppelte", () => assert.deepEqual(findePlatzhalter("[A] b [C] [A]"), ["[A]", "[C]"]));
test("Kalenderdatei: CRLF und höchstens 75 Bytes je Zeile", () => {
  const ics = erstelleIcs({ ...demoAnalyse("2026-12-22"), absender: "Amt; für, Größe" });
  for (const z of ics.split("\r\n")) assert.ok(Buffer.byteLength(z) <= 75, z);
  assert.ok(ics.includes("SUMMARY:Frist: Amt\\; für\\, Größe"));
});
