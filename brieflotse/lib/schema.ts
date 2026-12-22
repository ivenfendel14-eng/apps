import { z } from "zod";
import { berechneFrist, istDatum, tageBis, waehleFrist, type Kandidat } from "./frist.ts";
import type { BriefAnalyse } from "./types.ts";

/**
 * Was die KI liefert. Das ist mehr als die Antwort an die Oberfläche:
 * Die KI liest nur Bausteine der Frist ab, gerechnet wird in frist.ts.
 */
export const KI_SCHEMA = {
  type: "object",
  additionalProperties: false,
  properties: {
    lesbar: { type: "boolean", description: "false, wenn kein Brief zu sehen ist oder der Text nicht lesbar ist" },
    absender: { type: "string" },
    betreff: { type: "string", description: "Kurzer Titel des Anliegens, höchstens 8 Wörter" },
    wasWollenDie: { type: "string", description: "Ein kurzer Satz: Was wollen die?" },
    wasMussIchTun: { type: "string", description: "Ein kurzer Satz: Was muss ich tun?" },
    wasPassiertSonst: { type: "string", description: "Ein kurzer Satz: Was passiert, wenn ich nichts tue?" },
    dringlichkeit: { type: "string", enum: ["hoch", "mittel", "niedrig"] },
    briefDatum: { type: ["string", "null"], description: "Datum des Briefs, YYYY-MM-DD, sonst null" },
    festesFristDatum: { type: ["string", "null"], description: "Nur ein Stichtag, der wörtlich im Brief steht, YYYY-MM-DD, sonst null" },
    festeFristWofuer: { type: "string", description: "Wofür der feste Stichtag gilt, z. B. Zahlung. Sonst leer" },
    fristStart: { type: "string", enum: ["bescheid_post", "zugang", "briefdatum", "keine"] },
    fristAnzahl: { type: ["integer", "null"] },
    fristEinheit: { type: "string", enum: ["tage", "wochen", "monate", "monatsende", "keine"] },
    fristWofuer: { type: "string", description: "Wofür die berechnete Frist gilt, z. B. Widerspruch. Sonst leer" },
    steuerbescheid: { type: "boolean", description: "true bei Bescheiden vom Finanzamt oder nach der Abgabenordnung" },
    handlungsbedarf: { type: "boolean" },
    antwortEntwurf: { type: "string", description: "Fertiger Brief oder leer, wenn kein Handlungsbedarf besteht" },
  },
  required: [
    "lesbar", "absender", "betreff", "wasWollenDie", "wasMussIchTun", "wasPassiertSonst",
    "dringlichkeit", "briefDatum", "festesFristDatum", "festeFristWofuer", "fristStart",
    "fristAnzahl", "fristEinheit", "fristWofuer", "steuerbescheid", "handlungsbedarf", "antwortEntwurf",
  ],
};

const klein = (v: unknown) => (typeof v === "string" ? v.toLowerCase() : v);

export const KiAntwort = z.object({
  lesbar: z.boolean(),
  absender: z.string(),
  betreff: z.string(),
  wasWollenDie: z.string(),
  wasMussIchTun: z.string(),
  wasPassiertSonst: z.string(),
  dringlichkeit: z.preprocess(klein, z.enum(["hoch", "mittel", "niedrig"])),
  briefDatum: z.string().nullable(),
  festesFristDatum: z.string().nullable(),
  festeFristWofuer: z.string(),
  fristStart: z.preprocess(klein, z.enum(["bescheid_post", "zugang", "briefdatum", "keine"])),
  fristAnzahl: z.number().int().nullable(),
  fristEinheit: z.preprocess(klein, z.enum(["tage", "wochen", "monate", "monatsende", "keine"])),
  fristWofuer: z.string(),
  steuerbescheid: z.boolean(),
  handlungsbedarf: z.boolean(),
  antwortEntwurf: z.string(),
});
export type KiAntwort = z.infer<typeof KiAntwort>;

/** Baut aus der KI-Antwort das Ergebnis für die Oberfläche. */
export function zuAnalyse(ki: KiAntwort, heute: string): BriefAnalyse {
  const kandidaten: Kandidat[] = [];
  if (istDatum(ki.festesFristDatum)) {
    kandidaten.push({
      datum: ki.festesFristDatum,
      wofuer: ki.festeFristWofuer.trim(),
      erklaerung: "Dieses Datum steht so im Brief.",
    });
  }
  const berechnet = berechneFrist({
    briefDatum: ki.briefDatum,
    start: ki.fristStart,
    anzahl: ki.fristAnzahl,
    einheit: ki.fristEinheit,
    steuerbescheid: ki.steuerbescheid,
  });
  if (berechnet) kandidaten.push({ ...berechnet, wofuer: ki.fristWofuer.trim() });

  const frist = waehleFrist(kandidaten, heute);
  const fristOhneDatum = !berechnet && ki.fristStart !== "keine" && ki.fristEinheit !== "keine";

  let erklaerung = frist?.erklaerung ?? "In diesem Brief steht keine Frist.";
  if (fristOhneDatum) {
    const hinweis =
      "Es gibt eine Frist, aber wir konnten das Briefdatum nicht sicher lesen. Schau bitte selbst im Brief nach.";
    erklaerung = frist ? `${frist.erklaerung} ${hinweis}` : hinweis;
  }

  const knapp = frist !== null && ki.handlungsbedarf && tageBis(frist.datum, heute) <= 7;

  return {
    absender: ki.absender.trim() || "Unbekannter Absender",
    betreff: ki.betreff.trim() || "Ohne Betreff",
    zusammenfassung: [ki.wasWollenDie, ki.wasMussIchTun, ki.wasPassiertSonst].map((s) => s.trim()),
    dringlichkeit: knapp ? "hoch" : ki.dringlichkeit,
    fristDatum: frist?.datum ?? null,
    fristErklaerung: erklaerung,
    handlungsbedarf: ki.handlungsbedarf,
    antwortEntwurf: ki.handlungsbedarf ? ki.antwortEntwurf.trim() : "",
  };
}
