"use client";

import { Check, Heart, Lightbulb, Timer } from "lucide-react";
import { useEffect, useState } from "react";
import { minutenImText, useTimer } from "@/lib/timer";
import type { Rezept } from "@/lib/typen";
import { Titel, Zurueck } from "./Bausteine";
import { KuechenTimer } from "./KuechenTimer";

/** Lässt den Bildschirm beim Kochen an, wenn der Browser das kann. */
function useBildschirmAn() {
  useEffect(() => {
    let sperre: WakeLockSentinel | null = null;
    let aktiv = true;
    const hole = async () => {
      if (document.visibilityState !== "visible") return;
      try {
        const neu = await navigator.wakeLock?.request("screen");
        if (aktiv) sperre = neu ?? null;
        else void neu?.release();
      } catch {
        // z. B. Stromsparmodus
      }
    };
    void hole();
    document.addEventListener("visibilitychange", hole);
    return () => {
      aktiv = false;
      document.removeEventListener("visibilitychange", hole);
      void sperre?.release();
    };
  }, []);
}

export function KochModus(p: { rezept: Rezept; istFavorit: boolean; onFavorit: () => void; onZurueck: () => void }) {
  const { rezept: r } = p;
  const [erledigt, setErledigt] = useState<number[]>([]);
  const timer = useTimer();
  useBildschirmAn();

  const aktuell = r.schritte.findIndex((_, i) => !erledigt.includes(i));
  const fertig = aktuell === -1;

  return (
    <div className="flex min-h-dvh flex-col">
      <main className="mx-auto w-full max-w-2xl grow px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-8">
        <div className="flex items-center justify-between">
          <Zurueck onClick={p.onZurueck} />
          <button
            onClick={p.onFavorit}
            aria-pressed={p.istFavorit}
            className="flex min-h-11 items-center gap-2 rounded-full px-3 font-medium text-terrakotta"
          >
            <Heart className="size-6" fill={p.istFavorit ? "currentColor" : "none"} aria-hidden />
            {p.istFavorit ? "Gemerkt" : "Merken"}
          </button>
        </div>

        <Titel className="mt-3 text-4xl leading-[1.02] wrap-anywhere">{r.titel}</Titel>
        <p className="mt-2 text-lg text-tinte-hell">
          {r.zubereitungszeitMinuten} Minuten, {r.schwierigkeit.toLowerCase()}, für 2 Personen
        </p>
        <p className="mt-4 text-lg leading-snug">
          <span className="font-bold">Leg bereit:</span> {r.verwendeteZutaten.join(", ")}
        </p>

        <ol className="mt-6 border-t border-linie">
          {r.schritte.map((schritt, i) => {
            const ab = erledigt.includes(i);
            const minuten = minutenImText(schritt);
            return (
              <li key={i} className={`border-b border-linie ${i === aktuell ? "-mx-3 rounded-xl bg-salbei-100 px-3" : ""}`}>
                <label className="flex cursor-pointer gap-4 py-5">
                  <input
                    type="checkbox"
                    checked={ab}
                    onChange={() => setErledigt((alt) => (ab ? alt.filter((x) => x !== i) : [...alt, i]))}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden
                    className={`flex size-10 shrink-0 items-center justify-center rounded-full border-2 text-lg font-bold peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-terrakotta ${
                      ab ? "border-salbei-700 bg-salbei-700 text-creme" : "border-tinte"
                    }`}
                  >
                    {ab ? <Check className="size-6" /> : i + 1}
                  </span>
                  <span className={`pt-0.5 text-[1.4rem] leading-[1.35] ${ab ? "text-tinte-hell line-through decoration-1" : ""}`}>
                    {schritt}
                  </span>
                </label>
                {minuten !== null && !ab && (
                  <button
                    onClick={() => timer.starte(minuten)}
                    className="mb-5 ml-14 flex min-h-11 items-center gap-2 rounded-lg border-2 border-tinte px-4 font-semibold"
                  >
                    <Timer className="size-5" aria-hidden />
                    {minuten} Min stellen
                  </button>
                )}
              </li>
            );
          })}
        </ol>

        {fertig && (
          <p role="status" className="mt-6 text-2xl font-bold tracking-tight">
            Fertig. Guten Appetit!
          </p>
        )}
        {r.profiTipp && (
          <aside className="mt-6 flex gap-3 rounded-xl bg-klebeband p-4 text-lg leading-snug">
            <Lightbulb className="mt-0.5 size-6 shrink-0" aria-hidden />
            <p>
              <span className="font-bold">Profi-Tipp:</span> {r.profiTipp}
            </p>
          </aside>
        )}
      </main>
      <KuechenTimer timer={timer} />
    </div>
  );
}
