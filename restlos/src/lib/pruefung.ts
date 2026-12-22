import type { Ernaehrung, Rezept, RezeptAnfrage, RezeptAntwort, Zeit } from "./typen";
import { MAX_ZUTAT_LAENGE, MAX_ZUTATEN, fehlendeZutaten, unpassendeZutaten, vereine } from "./zutaten";

const istObjekt = (x: unknown): x is Record<string, unknown> => typeof x === "object" && x !== null && !Array.isArray(x);
const istText = (x: unknown): x is string => typeof x === "string" && x.trim().length > 0;
const istTextListe = (x: unknown): x is string[] => Array.isArray(x) && x.every((e) => typeof e === "string");

/** 5 MB Bild werden als Base64 etwa ein Drittel größer. */
export const MAX_BASE64 = 6_900_000;

export function leseAnfrage(roh: unknown): RezeptAnfrage | { fehler: string } {
  if (!istObjekt(roh)) return { fehler: "Die Anfrage ist leer oder kaputt." };

  const zutaten = roh.zutaten ?? [];
  if (!istTextListe(zutaten) || zutaten.length > MAX_ZUTATEN || zutaten.some((z) => z.length > MAX_ZUTAT_LAENGE)) {
    return { fehler: `Bitte höchstens ${MAX_ZUTATEN} Zutaten mit je ${MAX_ZUTAT_LAENGE} Zeichen angeben.` };
  }

  const zeit = roh.zeit ?? "egal";
  if (zeit !== "10" && zeit !== "20" && zeit !== "egal") return { fehler: "Diese Zeitangabe gibt es nicht." };
  const ernaehrung = roh.ernaehrung ?? "alles";
  if (ernaehrung !== "alles" && ernaehrung !== "vegetarisch" && ernaehrung !== "vegan") {
    return { fehler: "Diese Ernährung gibt es nicht." };
  }

  let bild: RezeptAnfrage["bild"];
  if (roh.bild != null) {
    const b = roh.bild;
    if (!istObjekt(b) || !istText(b.daten) || !/^[A-Za-z0-9+/]+=*$/.test(b.daten)) {
      return { fehler: "Das Foto konnte nicht gelesen werden." };
    }
    if (b.mediaType !== "image/jpeg" && b.mediaType !== "image/png" && b.mediaType !== "image/webp") {
      return { fehler: "Bitte ein Foto als JPG, PNG oder WebP nehmen." };
    }
    if (b.daten.length > MAX_BASE64) return { fehler: "Das Foto ist zu groß. Höchstens 5 MB sind möglich." };
    bild = { mediaType: b.mediaType, daten: b.daten };
  }

  const liste = vereine(zutaten);
  if (!bild && liste.length === 0) return { fehler: "Mach ein Foto oder wähle mindestens eine Zutat aus." };
  return { bild, zutaten: liste, zeit, ernaehrung };
}

function istRezept(x: unknown): x is Rezept {
  return (
    istObjekt(x) &&
    istText(x.titel) &&
    typeof x.zubereitungszeitMinuten === "number" &&
    x.zubereitungszeitMinuten > 0 &&
    (x.schwierigkeit === "Kinderleicht" || x.schwierigkeit === "Machbar") &&
    istTextListe(x.verwendeteZutaten) &&
    x.verwendeteZutaten.length > 0 &&
    istTextListe(x.schritte) &&
    x.schritte.length > 0 &&
    typeof x.profiTipp === "string"
  );
}

/** Prüft nur die Form. Auch gespeicherte Favoriten laufen hier durch. */
export function istRezeptListe(x: unknown): x is Rezept[] {
  return Array.isArray(x) && x.every(istRezept);
}

export function istRezeptAntwort(x: unknown): x is RezeptAntwort {
  return istObjekt(x) && istTextListe(x.erkannteZutaten) && istRezeptListe(x.rezepte);
}

/** Prüft, ob die KI sich an die Regeln gehalten hat. Leere Liste = alles gut. */
export function findeRegelverstoesse(
  antwort: RezeptAntwort,
  regeln: { zutaten: string[]; zeit: Zeit; ernaehrung: Ernaehrung },
): string[] {
  const fehler: string[] = [];
  const vorhanden = vereine(regeln.zutaten, antwort.erkannteZutaten);

  if (antwort.rezepte.length !== 3) fehler.push(`Es müssen genau 3 Rezepte sein, nicht ${antwort.rezepte.length}.`);

  for (const r of antwort.rezepte) {
    const fehlt = fehlendeZutaten(r.verwendeteZutaten, vorhanden);
    if (fehlt.length) fehler.push(`„${r.titel}“ nutzt Zutaten, die nicht da sind: ${fehlt.join(", ")}.`);
    if (r.schritte.length > 5) fehler.push(`„${r.titel}“ hat mehr als 5 Schritte.`);
    if (regeln.zeit !== "egal" && r.zubereitungszeitMinuten > Number(regeln.zeit)) {
      fehler.push(`„${r.titel}“ dauert länger als ${regeln.zeit} Minuten.`);
    }
    const falsch = unpassendeZutaten(r.verwendeteZutaten, regeln.ernaehrung);
    if (falsch.length) fehler.push(`„${r.titel}“ ist nicht ${regeln.ernaehrung}: ${falsch.join(", ")}.`);
  }
  return fehler;
}
