import { createHash, timingSafeEqual } from "node:crypto";
import Anthropic from "@anthropic-ai/sdk";
import { heuteIso, formatDatum } from "@/lib/frist";
import { SYSTEM_PROMPT } from "@/lib/prompt";
import { KI_SCHEMA, KiAntwort, zuAnalyse } from "@/lib/schema";
import type { AnalyseFehler, BriefAnalyse } from "@/lib/types";

export const maxDuration = 120;

const MODELL = process.env.ANTHROPIC_MODEL || "claude-sonnet-5-6";
const MAX_ZEICHEN = 4_000_000; // Base64, etwa 3 MB Bild

const antwort = (body: BriefAnalyse | AnalyseFehler, status = 200) =>
  Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

const fehler = (status: number, code: string, text: string) => antwort({ code, fehler: text }, status);

const hash = (s: string) => createHash("sha256").update(s).digest();

/** Prüft den Zugangscode. Online ist er Pflicht, auf dem eigenen PC nicht. */
function zugangFehler(req: Request): Response | null {
  const soll = process.env.ZUGANGSCODE;
  if (!soll) {
    return process.env.RENDER
      ? fehler(503, "kein_code", "Es ist noch kein Zugangscode eingerichtet. Teste solange den Demo-Brief.")
      : null;
  }
  let ist = "";
  try {
    ist = decodeURIComponent(req.headers.get("x-zugangscode") ?? "");
  } catch {}
  return timingSafeEqual(hash(ist), hash(soll)) ? null : fehler(401, "zugang", ist ? "Der Zugangscode stimmt nicht." : "Gib bitte deinen Zugangscode ein.");
}

export async function POST(req: Request) {
  // Andere Webseiten sollen den API-Key nicht mitbenutzen.
  if (req.headers.get("sec-fetch-site") === "cross-site") {
    return fehler(403, "verboten", "Diese Anfrage ist nicht erlaubt.");
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return fehler(503, "kein_key", "Es ist noch kein API-Key eingerichtet. Teste solange den Demo-Brief.");
  }
  const gesperrt = zugangFehler(req);
  if (gesperrt) return gesperrt;
  if (Number(req.headers.get("content-length") ?? 0) > MAX_ZEICHEN + 1000) {
    return fehler(413, "zu_gross", "Das Bild ist zu groß. Nimm bitte ein kleineres.");
  }

  let bild: unknown;
  try {
    bild = (await req.json())?.bild;
  } catch {
    return fehler(400, "ungueltig", "Die Anfrage war unvollständig. Lade das Bild bitte noch einmal hoch.");
  }
  if (typeof bild !== "string" || bild.length > MAX_ZEICHEN) {
    return fehler(400, "ungueltig", "Das Bild fehlt oder ist zu groß. Lade es bitte noch einmal hoch.");
  }
  const treffer = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/.exec(bild);
  if (!treffer) {
    return fehler(415, "format", "Dieses Format geht nicht. Nimm bitte ein Bild als JPG, PNG oder WEBP.");
  }

  const heute = heuteIso("Europe/Berlin");
  const client = new Anthropic({ timeout: 100_000, maxRetries: 1 });

  try {
    // Neuere Modelle können am Schema scheitern. Dann versuchen wir es genau einmal neu.
    for (let versuch = 0; versuch < 2; versuch++) {
      const msg = await client.messages.create(
        {
          model: MODELL,
          max_tokens: 8000,
          system: SYSTEM_PROMPT,
          output_config: { format: { type: "json_schema", schema: KI_SCHEMA } },
          messages: [{
            role: "user",
            content: [
              {
                type: "image",
                source: {
                  type: "base64",
                  media_type: treffer[1] as "image/jpeg" | "image/png" | "image/webp",
                  data: treffer[2],
                },
              },
              { type: "text", text: `Heute ist der ${formatDatum(heute)}. Werte diesen Brief aus.` },
            ],
          }],
        },
        { signal: req.signal },
      );

      if (msg.stop_reason === "refusal") {
        return fehler(422, "abgelehnt", "Die KI kann dieses Dokument nicht auswerten.");
      }
      if (msg.stop_reason !== "end_turn") continue;

      const text = msg.content.map((b) => (b.type === "text" ? b.text : "")).join("");
      let json: unknown;
      try {
        json = JSON.parse(text);
      } catch {
        continue;
      }
      const ki = KiAntwort.safeParse(json);
      if (!ki.success) continue;
      if (!ki.data.lesbar) {
        return fehler(422, "unlesbar",
          "Auf dem Bild ist kein lesbarer Brief. Leg ihn flach hin, sorge für Licht und mach ein neues Foto.");
      }
      return antwort(zuAnalyse(ki.data, heute));
    }
    return fehler(502, "ki_format", "Die Auswertung hat nicht geklappt. Versuche es bitte noch einmal.");
  } catch (e) {
    // Nur die Art des Fehlers loggen, nie Inhalte aus dem Brief.
    console.error("[analyze]", e instanceof Error ? e.name : "Fehler",
      e instanceof Anthropic.APIError ? e.status : "");

    if (e instanceof Anthropic.APIUserAbortError) return fehler(499, "abgebrochen", "Abgebrochen.");
    if (e instanceof Anthropic.AuthenticationError || e instanceof Anthropic.PermissionDeniedError) {
      return fehler(503, "key_falsch", "Der API-Key stimmt nicht. Prüfe ihn in der Datei .env.local.");
    }
    if (e instanceof Anthropic.NotFoundError) {
      return fehler(503, "modell", "Das eingestellte KI-Modell gibt es nicht. Prüfe ANTHROPIC_MODEL.");
    }
    if (e instanceof Anthropic.RateLimitError) {
      return fehler(429, "limit", "Gerade sind es zu viele Anfragen. Warte eine Minute und versuche es noch einmal.");
    }
    if (e instanceof Anthropic.APIConnectionTimeoutError) {
      return fehler(504, "zeit", "Die Auswertung hat zu lange gedauert. Versuche es bitte noch einmal.");
    }
    if (e instanceof Anthropic.BadRequestError) {
      return fehler(502, "abgewiesen",
        "Die KI hat die Anfrage abgewiesen. Prüfe das Guthaben vom API-Konto oder nimm ein anderes Bild.");
    }
    return fehler(502, "ki_weg", "Die KI ist gerade nicht erreichbar. Versuche es gleich noch einmal.");
  }
}
