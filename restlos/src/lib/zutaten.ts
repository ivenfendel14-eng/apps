/** Zutaten, die man auf der Startseite direkt antippen kann. */
export const SCHNELL_TAGS = [
  "Eier",
  "Nudeln",
  "Tomaten",
  "Käse",
  "Reis",
  "Zwiebeln",
  "Sahne",
  "Kartoffeln",
  "Paprika",
  "Milch",
  "Butter",
  "Brot",
  "Knoblauch",
  "Karotten",
  "Mehl",
  "Joghurt",
  "Kichererbsen",
  "Schinken",
];

export const MAX_ZUTATEN = 60;
export const MAX_ZUTAT_LAENGE = 40;

function vereinfache(text: string): string {
  const wort = text
    .toLowerCase()
    .replace(/\(.*?\)/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // ä -> a, damit Apfel und Äpfel zusammenpassen
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return wort === "eier" ? "ei" : wort;
}

function einzahlMehrzahl(a: string, b: string): boolean {
  if (a === b) return a.length > 0;
  const [kurz, lang] = a.length <= b.length ? [a, b] : [b, a];
  return kurz.length >= 4 && lang.startsWith(kurz) && /^(n|en|e|er|s)$/.test(lang.slice(kurz.length));
}

/** Ist es dieselbe Zutat? "Tomate" und "Tomaten" ja, "Zwiebeln" und "Frühlingszwiebeln" nein. */
export function gleicheZutat(a: string, b: string): boolean {
  return einzahlMehrzahl(vereinfache(a), vereinfache(b));
}

const BEIWORT = /^(rot|grun|gelb|weiss|braun|frisch|gekocht|gerieben|klein|gross|reif|alt|getrocknet|gehackt|passiert|tk|bio)(e|er|es|en)?$/;
const kernWoerter = (text: string) => {
  const woerter = vereinfache(text).split(" ");
  const kern = woerter.filter((w) => !BEIWORT.test(w));
  return kern.length ? kern : woerter;
};

/**
 * Lockerer Vergleich für Rezepte: Wer "Käse" braucht, kann vorhandenen "Reibekäse" nehmen.
 * Andersherum gilt es nicht: "Kokosmilch" ist nicht da, nur weil "Milch" da ist.
 */
export function zutatPasst(gesucht: string, vorhanden: string): boolean {
  if (gleicheZutat(gesucht, vorhanden)) return true;
  const da = kernWoerter(vorhanden);
  return kernWoerter(gesucht).some((g) => da.some((v) => einzahlMehrzahl(g, v) || (g.length >= 4 && v.endsWith(g))));
}

/** Salz, Pfeffer, Öl und Wasser hat jeder. Sie zählen nie als fehlend. */
export function istBasis(zutat: string): boolean {
  return /^(salz|pfeffer|wasser|((oliven|raps|sonnenblumen|speise|brat|pflanzen)?ol))$/.test(vereinfache(zutat));
}

export function fehlendeZutaten(verwendet: string[], vorhanden: string[]): string[] {
  return verwendet.filter((z) => !istBasis(z) && !vorhanden.some((v) => zutatPasst(z, v)));
}

/** Führt Listen zusammen, ohne dieselbe Zutat doppelt zu zeigen. */
export function vereine(...listen: string[][]): string[] {
  const ergebnis: string[] = [];
  for (const roh of listen.flat()) {
    const zutat = roh.replace(/\s+/g, " ").trim().slice(0, MAX_ZUTAT_LAENGE);
    if (zutat && !ergebnis.some((e) => gleicheZutat(e, zutat))) ergebnis.push(zutat);
  }
  return ergebnis.slice(0, MAX_ZUTATEN);
}

const FLEISCH_FISCH =
  /(fleisch(?!tomate)|hahnchen|huhn|pute|schinken|speck|bacon|wurst|salami|hack\b|gehacktes|steak|schnitzel|fisch|lachs|garnele|sardelle|gelatine)/;
const TIERISCH =
  /(^|\s)(ei|eier|eigelb|eiweiss|honig|ghee)(\s|$)|milch|kase|sahne|butter|joghurt|quark|schmand|mozzarella|parmesan|feta|gouda|cheddar|frischkase|mascarpone/;
const PFLANZLICH = /vegan|pflanzlich|soja|hafer|mandel|kokos|erdnuss|nussmus|vegetarisch|tofu|margarine|butternut|butterbohne|milchreis/;

/** Zutaten, die nicht zur gewählten Ernährung passen (grobe Prüfung über den Namen). */
export function unpassendeZutaten(zutaten: string[], ernaehrung: "alles" | "vegetarisch" | "vegan"): string[] {
  if (ernaehrung === "alles") return [];
  return zutaten.filter((zutat) => {
    const name = vereinfache(zutat);
    if (PFLANZLICH.test(name)) return false;
    return FLEISCH_FISCH.test(name) || (ernaehrung === "vegan" && TIERISCH.test(name));
  });
}
