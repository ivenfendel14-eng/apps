"use client";

import { CalendarPlus } from "lucide-react";
import { useState } from "react";
import { herunterladen } from "@/lib/browser";
import { formatDatum, heuteIso, istFeiertag, istWochenende, plusTage, tageBis } from "@/lib/frist";
import { erstelleIcs } from "@/lib/ics";
import type { BriefAnalyse } from "@/lib/types";

const MAX_TAGE = 42;

function restText(tage: number): string {
  if (tage === 0) return "Heute ist der letzte Tag";
  if (tage === 1) return "Noch 1 Tag";
  if (tage > 1) return `Noch ${tage} Tage`;
  return tage === -1 ? "Seit 1 Tag vorbei" : `Seit ${-tage} Tagen vorbei`;
}

export default function FristenKarte({ analyse }: { analyse: BriefAnalyse }) {
  const [gespeichert, setGespeichert] = useState(false);
  const { fristDatum, fristErklaerung } = analyse;

  if (!fristDatum) {
    return (
      <section aria-labelledby="frist" className="rounded-xl bg-nebel p-6">
        <h2 id="frist" className="text-2xl font-bold">Kein Stichtag gefunden</h2>
        <p className="mt-2">{fristErklaerung}</p>
      </section>
    );
  }

  const heute = heuteIso();
  const tage = tageBis(fristDatum, heute);
  const wochentag = new Intl.DateTimeFormat("de-DE", { weekday: "long", timeZone: "UTC" })
    .format(new Date(`${fristDatum}T00:00:00Z`));

  return (
    <section aria-labelledby="frist" className="rounded-xl bg-lotse p-6 text-white sm:p-7">
      <h2 id="frist" className="text-lg font-semibold">Stichtag, {wochentag}</h2>
      <p className="mt-1 text-5xl font-bold tracking-tight tabular-nums">{formatDatum(fristDatum)}</p>
      <p className={`mt-3 text-2xl font-bold ${tage <= 7 ? "w-fit rounded bg-white px-2.5 text-rot" : ""}`}>
        {restText(tage)}
      </p>

      {tage > 0 && tage <= MAX_TAGE && (
        <div className="mt-5" aria-hidden="true">
          <div className="flex h-9 items-end gap-[3px]">
            {Array.from({ length: tage }, (_, i) => {
              const tag = plusTage(heute, i + 1);
              const frei = istWochenende(tag) || istFeiertag(tag);
              const letzter = i === tage - 1;
              return (
                <span key={tag}
                  className={`max-w-4 flex-1 rounded-[2px] ${
                    letzter ? "h-9 bg-white" : frei ? "h-2 bg-white/35" : "h-5 bg-white/60"}`} />
              );
            })}
          </div>
          <p className="mt-2 text-base text-white/85">Ein Strich ist ein Tag. Kurz heißt Wochenende oder Feiertag.</p>
        </div>
      )}

      {tage < 0 && (
        <p className="mt-4">
          Reagiere trotzdem sofort und lass dich beraten, zum Beispiel bei der Verbraucherzentrale. Manchmal lässt sich noch etwas retten.
        </p>
      )}

      {tage >= 0 && (
        <button type="button" className="knopf mt-5 w-full bg-white text-lotse hover:bg-nebel"
          onClick={() => {
            herunterladen(new Blob([erstelleIcs(analyse)], { type: "text/calendar;charset=utf-8" }), `Frist_${fristDatum}.ics`);
            setGespeichert(true);
          }}>
          <CalendarPlus className="size-5" aria-hidden="true" /> In Kalender speichern
        </button>
      )}
      <p role="status" className={gespeichert ? "mt-2 text-base" : "sr-only"}>
        {gespeichert ? "Öffne die Datei, dann steht der Termin im Kalender." : ""}
      </p>

      <details className="mt-4 border-t border-white/25 pt-3" open>
        <summary className="cursor-pointer font-semibold">So kommt das Datum zustande</summary>
        <p className="mt-1.5 text-base text-white/90">{fristErklaerung}</p>
        <p className="mt-1.5 text-base text-white/90">
          Dein Schreiben oder dein Geld muss bis dahin angekommen sein, nicht nur abgeschickt. Prüfe das Datum bitte im Original.
        </p>
      </details>
    </section>
  );
}
