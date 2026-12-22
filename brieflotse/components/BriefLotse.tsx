"use client";

import { useEffect, useRef, useState } from "react";
import { bildVorbereiten } from "@/lib/browser";
import { demoAnalyse } from "@/lib/demo";
import type { AnalyseFehler, BriefAnalyse } from "@/lib/types";
import Ergebnis from "./Ergebnis";
import Ladeanzeige from "./Ladeanzeige";
import Logo from "./Logo";
import UploadBereich from "./UploadBereich";

type Zustand =
  | { art: "start" }
  | { art: "laden"; demo: boolean }
  | { art: "ergebnis"; analyse: BriefAnalyse; demo: boolean };

const CODE_KEY = "brieflotse-zugangscode";

function gemerkterCode(): string {
  try {
    return localStorage.getItem(CODE_KEY) ?? "";
  } catch {
    return "";
  }
}

export default function BriefLotse() {
  const [zustand, setZustand] = useState<Zustand>({ art: "start" });
  const [bild, setBild] = useState<string | null>(null);
  const [fehler, setFehler] = useState<string | null>(null);
  const [codeNoetig, setCodeNoetig] = useState(false);
  const abbruch = useRef<AbortController | null>(null);

  useEffect(() => () => abbruch.current?.abort(), []);

  async function bildWaehlen(datei: File) {
    setFehler(null);
    try {
      setBild(await bildVorbereiten(datei));
    } catch (e) {
      setBild(null);
      setFehler((e as Error).message);
    }
  }

  async function analysieren(neuerCode?: string) {
    if (!bild) return;
    const code = neuerCode ?? gemerkterCode();
    const strg = new AbortController();
    abbruch.current = strg;
    setFehler(null);
    setZustand({ art: "laden", demo: false });
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Zugangscode": encodeURIComponent(code) },
        body: JSON.stringify({ bild }),
        signal: strg.signal,
      });
      const daten = (await res.json().catch(() => null)) as BriefAnalyse | AnalyseFehler | null;
      if (strg.signal.aborted) return;
      if (res.status === 401) setCodeNoetig(true);
      if (!res.ok || !daten || "fehler" in daten) {
        throw new Error(daten && "fehler" in daten
          ? daten.fehler
          : "Der Server antwortet nicht richtig. Versuche es bitte noch einmal.");
      }
      if (neuerCode) {
        try {
          localStorage.setItem(CODE_KEY, neuerCode);
        } catch {}
      }
      setCodeNoetig(false);
      setZustand({ art: "ergebnis", analyse: daten, demo: false });
      window.scrollTo(0, 0);
    } catch (e) {
      if (strg.signal.aborted) return;
      setFehler(e instanceof TypeError
        ? "Keine Verbindung. Prüfe dein Internet und versuche es noch einmal."
        : (e as Error).message);
      setZustand({ art: "start" });
    }
  }

  function demoLaden() {
    const strg = new AbortController();
    abbruch.current = strg;
    setFehler(null);
    setZustand({ art: "laden", demo: true });
    setTimeout(() => {
      if (strg.signal.aborted) return;
      setZustand({ art: "ergebnis", analyse: demoAnalyse(), demo: true });
      window.scrollTo(0, 0);
    }, 2600);
  }

  function neuStarten() {
    abbruch.current?.abort();
    setBild(null);
    setFehler(null);
    setZustand({ art: "start" });
    window.scrollTo(0, 0);
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col px-5 sm:px-8">
      <header className="flex items-center justify-between gap-4 py-5">
        <span className="flex items-center gap-3 text-xl font-bold text-lotse">
          <Logo className="h-7" /> BriefLotse
        </span>
        {zustand.art === "ergebnis" && (
          <button type="button" onClick={neuStarten} className="knopf-rand">Neuer Brief</button>
        )}
      </header>

      <main className="flex-1 pb-12 pt-4 sm:pt-8">
        {zustand.art === "start" && (
          <UploadBereich
            bild={bild}
            fehler={fehler}
            codeNoetig={codeNoetig}
            onBild={bildWaehlen}
            onEntfernen={() => { setBild(null); setFehler(null); }}
            onAnalysieren={analysieren}
            onDemo={demoLaden}
          />
        )}
        {zustand.art === "laden" && (
          <Ladeanzeige
            bild={zustand.demo ? null : bild}
            onAbbrechen={() => { abbruch.current?.abort(); setZustand({ art: "start" }); }}
          />
        )}
        {zustand.art === "ergebnis" && <Ergebnis analyse={zustand.analyse} demo={zustand.demo} />}
      </main>

      <footer className="border-t border-linie py-6 text-base text-schiefer">
        Hinweis: Diese KI-Auswertung ersetzt keine Rechtsberatung.
      </footer>
    </div>
  );
}
