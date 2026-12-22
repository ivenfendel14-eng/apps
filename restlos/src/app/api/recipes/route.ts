import { createHash, timingSafeEqual } from "node:crypto";
import Anthropic from "@anthropic-ai/sdk";
import { ANTWORT_SCHEMA, SYSTEM_PROMPT, baueAuftrag } from "@/lib/prompt";
import { MAX_BASE64, findeRegelverstoesse, istRezeptAntwort, leseAnfrage } from "@/lib/pruefung";
import type { RezeptAnfrage, RezeptAntwort } from "@/lib/typen";

export const maxDuration = 120;

const MODELL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-6";
const VERSUCHE = 2;

// Einfache Bremse gegen Missbrauch. Zählt pro Server-Prozess, ohne Datenbank.
const FENSTER_MS = 10 * 60_000;
const MAX_PRO_FENSTER = 20;
const zugriffe = new Map<string, number[]>();

function zuViele(ip: string): boolean {
  const jetzt = Date.now();
  if (zugriffe.size > 5000) zugriffe.clear();
  const letzte = (zugriffe.get(ip) ?? []).filter((t) => jetzt - t < FENSTER_MS);
  if (letzte.length >= MAX_PRO_FENSTER) return true;
  zugriffe.set(ip, [...letzte, jetzt]);
  return false;
}

const hash = (text: string) => createHash("sha256").update(text).digest();
const gleicherCode = (a: string, b: string) => timingSafeEqual(hash(a), hash(b));

const fehler = (status: number, text: string) => Response.json({ fehler: text }, { status });

class KiFehler extends Error {
  constructor(
    readonly status: number,
    text: string,
  ) {
    super(text);
  }
}

/** Ein Aufruf. Gibt null zurück, wenn die Antwort nicht zum Schema passt. */
async function frageKi(
  client: Anthropic,
  anfrage: RezeptAnfrage,
  korrektur: string[],
  signal: AbortSignal,
): Promise<RezeptAntwort | null> {
  const inhalt: Anthropic.ContentBlockParam[] = [];
  if (anfrage.bild) {
    inhalt.push({
      type: "image",
      source: { type: "base64", media_type: anfrage.bild.mediaType, data: anfrage.bild.daten },
    });
  }
  let auftrag = baueAuftrag(anfrage);
  if (korrektur.length) {
    auftrag += `\n\nEin früherer Versuch hatte diese Fehler. Vermeide sie:\n- ${korrektur.join("\n- ")}`;
  }
  inhalt.push({ type: "text", text: auftrag });

  const antwort = await client.messages.create(
    {
      model: MODELL,
      max_tokens: 8000,
      system: SYSTEM_PROMPT,
      messages: [{ role: "user", content: inhalt }],
      output_config: { effort: "low", format: { type: "json_schema", schema: ANTWORT_SCHEMA } },
    },
    { signal },
  );

  if (antwort.stop_reason === "refusal") {
    throw new KiFehler(422, "Mit diesem Foto oder diesen Zutaten geht es leider nicht. Versuch ein anderes Foto.");
  }
  // max_tokens und schema_enforcement_failed: Der Text ist unvollständig und darf nicht benutzt werden.
  if (antwort.stop_reason !== "end_turn") return null;

  const text = antwort.content.map((b) => (b.type === "text" ? b.text : "")).join("");
  try {
    const daten: unknown = JSON.parse(text);
    return istRezeptAntwort(daten) ? daten : null;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BASE64 + 20_000) {
    return fehler(413, "Das Foto ist zu groß. Höchstens 5 MB sind möglich.");
  }

  let roh: unknown;
  try {
    roh = await request.json();
  } catch {
    return fehler(400, "Die Anfrage ist leer oder kaputt.");
  }
  const anfrage = leseAnfrage(roh);
  if ("fehler" in anfrage) return fehler(400, anfrage.fehler);

  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey || apiKey === "your_api_key_here") {
    return fehler(503, "Der API-Key fehlt noch. Trag ihn in .env.local ein oder teste den Beispiel-Kühlschrank.");
  }

  const code = process.env.ZUGANGSCODE;
  if (!code && process.env.RENDER) {
    // Online ohne Code könnte jeder auf Kosten des API-Keys suchen.
    return fehler(503, "Der Zugangscode fehlt noch. Trag bei Render ZUGANGSCODE ein.");
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0].trim() || "lokal";
  if (zuViele(ip)) return fehler(429, "Das waren viele Anfragen. Versuch es in ein paar Minuten noch mal.");

  if (code) {
    let eingabe = "";
    try {
      eingabe = decodeURIComponent(request.headers.get("x-zugangscode") ?? "");
    } catch {
      // kaputt kodiert: zählt als falscher Code
    }
    if (!gleicherCode(eingabe, code)) return fehler(401, "Der Zugangscode fehlt oder stimmt nicht.");
  }

  const client = new Anthropic({ apiKey, timeout: 55_000, maxRetries: 1 });
  try {
    let verstoesse: string[] = [];
    for (let versuch = 1; versuch <= VERSUCHE; versuch++) {
      const antwort = await frageKi(client, anfrage, verstoesse, request.signal);
      if (!antwort) continue;

      if (antwort.rezepte.length === 0) {
        return fehler(422, "Daraus lässt sich noch kein Rezept machen. Nimm ein helleres Foto oder tippe Zutaten dazu.");
      }
      verstoesse = findeRegelverstoesse(antwort, anfrage);
      if (verstoesse.length === 0) {
        if (!anfrage.bild) antwort.erkannteZutaten = anfrage.zutaten;
        return Response.json(antwort);
      }
    }
    return fehler(502, "Die KI hat keine passenden Rezepte gefunden. Versuch es noch mal oder nimm mehr Zutaten dazu.");
  } catch (e) {
    if (e instanceof KiFehler) return fehler(e.status, e.message);
    if (e instanceof Anthropic.APIUserAbortError) return fehler(499, "Abgebrochen.");
    if (e instanceof Anthropic.AuthenticationError) return fehler(503, "Der API-Key ist ungültig. Prüf ihn in .env.local.");
    if (e instanceof Anthropic.RateLimitError) return fehler(429, "Die KI ist gerade ausgelastet. Versuch es gleich noch mal.");
    if (e instanceof Anthropic.APIConnectionError) return fehler(504, "Die KI antwortet nicht. Versuch es gleich noch mal.");
    // Nur Status und Art loggen, nie Foto oder Zutaten.
    console.error("KI-Fehler:", e instanceof Anthropic.APIError ? `${e.status} ${e.message}` : e);
    return fehler(502, "Die KI hatte ein Problem. Versuch es gleich noch mal.");
  }
}
