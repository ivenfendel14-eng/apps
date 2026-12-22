/**
 * Fristen-Rechner. Rechnet mit festen Regeln statt mit der KI.
 * Im Zweifel nimmt er das frühere Datum, damit niemand eine Frist verpasst.
 * Alle Daten sind Strings im Format YYYY-MM-DD und werden in UTC gerechnet.
 */

export type FristStart = "bescheid_post" | "zugang" | "briefdatum" | "keine";
export type FristEinheit = "tage" | "wochen" | "monate" | "monatsende" | "keine";

export interface RelativeFrist {
  briefDatum: string | null;
  start: FristStart;
  anzahl: number | null;
  einheit: FristEinheit;
  steuerbescheid: boolean;
}

export interface FristErgebnis {
  datum: string;
  erklaerung: string;
}

const TAG_MS = 86_400_000;

export function istDatum(s: string | null | undefined): s is string {
  if (!s || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

const zuDate = (s: string) => new Date(`${s}T00:00:00Z`);
const zuIso = (d: Date) => d.toISOString().slice(0, 10);

export const plusTage = (s: string, n: number) =>
  zuIso(new Date(zuDate(s).getTime() + n * TAG_MS));

export function plusMonate(s: string, n: number): string {
  const d = zuDate(s);
  const tag = d.getUTCDate();
  const letzter = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n + 1, 0));
  letzter.setUTCDate(Math.min(tag, letzter.getUTCDate()));
  return zuIso(letzter);
}

const monatsende = (s: string, n: number) => {
  const d = zuDate(s);
  return zuIso(new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n + 1, 0)));
};

/** Ostersonntag (Gaußsche Osterformel, gregorianisch). */
function ostern(jahr: number): string {
  const a = jahr % 19, b = Math.floor(jahr / 100), c = jahr % 100;
  const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const monat = Math.floor((h + l - 7 * m + 114) / 31);
  const tag = ((h + l - 7 * m + 114) % 31) + 1;
  return zuIso(new Date(Date.UTC(jahr, monat - 1, tag)));
}

/**
 * Nur Feiertage, die in ganz Deutschland gelten. Regionale Feiertage fehlen
 * absichtlich: Dann ist das angezeigte Datum höchstens zu früh, nie zu spät.
 */
export function istFeiertag(s: string): boolean {
  if (["01-01", "05-01", "10-03", "12-25", "12-26"].includes(s.slice(5))) return true;
  const o = ostern(Number(s.slice(0, 4)));
  return [-2, 1, 39, 50].some((n) => plusTage(o, n) === s);
}

export const istWochenende = (s: string) => [0, 6].includes(zuDate(s).getUTCDay());

export function naechsterWerktag(s: string): string {
  let d = s;
  while (istWochenende(d) || istFeiertag(d)) d = plusTage(d, 1);
  return d;
}

export const formatDatum = (s: string) => s.split("-").reverse().join(".");

export function tageBis(ziel: string, heute: string): number {
  return Math.round((zuDate(ziel).getTime() - zuDate(heute).getTime()) / TAG_MS);
}

/** Heutiges Datum, auf dem Server immer in deutscher Zeit. */
export function heuteIso(zeitzone?: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: zeitzone, year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
}

function dauerText(n: number, einheit: FristEinheit): string {
  if (einheit === "tage") return n === 1 ? "einen Tag" : `${n} Tage`;
  if (einheit === "wochen") return n === 1 ? "eine Woche" : `${n} Wochen`;
  return n === 1 ? "einen Monat" : `${n} Monate`;
}

export function berechneFrist(f: RelativeFrist): FristErgebnis | null {
  if (!istDatum(f.briefDatum) || f.start === "keine" || f.einheit === "keine") return null;
  if (!f.anzahl || f.anzahl < 1 || f.anzahl > 730) return null;

  let start = f.briefDatum;
  const saetze: string[] = [];

  if (f.start === "bescheid_post") {
    // § 122 AO, § 41 VwVfG, § 37 SGB X: seit 2025 vier Tage, davor drei.
    const tage = f.briefDatum >= "2025-01-01" ? 4 : 3;
    start = plusTage(f.briefDatum, tage);
    // § 108 Abs. 3 AO: Bei Steuerbescheiden rückt auch dieser Tag weiter.
    if (f.steuerbescheid) start = naechsterWerktag(start);
    saetze.push(
      `Der Bescheid ist vom ${formatDatum(f.briefDatum)}.`,
      `Per Post gilt er ${tage} Tage später als angekommen, hier am ${formatDatum(start)}.`,
    );
  } else if (f.start === "zugang") {
    saetze.push(
      `Die Frist startet, wenn der Brief bei dir ankommt.`,
      `Zur Sicherheit rechnen wir ab dem Briefdatum ${formatDatum(f.briefDatum)}. Kam er später an, hast du etwas länger Zeit.`,
    );
  } else {
    saetze.push(`Die Frist zählt ab dem Briefdatum ${formatDatum(f.briefDatum)}.`);
  }

  let ende: string;
  if (f.einheit === "tage") ende = plusTage(start, f.anzahl);
  else if (f.einheit === "wochen") ende = plusTage(start, f.anzahl * 7);
  else if (f.einheit === "monate") ende = plusMonate(start, f.anzahl);
  else ende = monatsende(start, f.anzahl);

  saetze.push(
    f.einheit === "monatsende"
      ? `Sie läuft bis zum Ende des ${f.anzahl}. Monats danach.`
      : `Ab dann hast du ${dauerText(f.anzahl, f.einheit)} Zeit.`,
  );

  const datum = naechsterWerktag(ende);
  if (datum !== ende) {
    saetze.push(
      `Der ${formatDatum(ende)} ist ein Wochenende oder Feiertag. Deshalb zählt der nächste Werktag.`,
    );
  }
  return { datum, erklaerung: saetze.join(" ") };
}

export interface Kandidat extends FristErgebnis {
  wofuer: string;
}

/** Nimmt die nächste offene Frist. Sind alle vorbei, die letzte. */
export function waehleFrist(kandidaten: Kandidat[], heute: string): FristErgebnis | null {
  if (kandidaten.length === 0) return null;
  const sortiert = [...kandidaten].sort((a, b) => a.datum.localeCompare(b.datum));
  const wahl = sortiert.find((k) => k.datum >= heute) ?? sortiert[sortiert.length - 1];
  const andere = sortiert.filter((k) => k !== wahl && k.datum !== wahl.datum);
  const teile = [wahl.wofuer ? `Stichtag für: ${wahl.wofuer}.` : "", wahl.erklaerung];
  for (const k of andere) {
    teile.push(`Außerdem wichtig: ${k.wofuer || "eine weitere Frist"}, ${
      k.datum < heute ? "war fällig am" : "bis zum"} ${formatDatum(k.datum)}.`);
  }
  return { datum: wahl.datum, erklaerung: teile.filter(Boolean).join(" ") };
}
