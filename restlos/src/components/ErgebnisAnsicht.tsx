"use client";

import { Plus, RefreshCw, X } from "lucide-react";
import { useState } from "react";
import type { Rezept } from "@/lib/typen";
import { Hinweis, Titel, Zurueck } from "./Bausteine";
import { RezeptKarte } from "./RezeptKarte";

export function ErgebnisAnsicht(p: {
  vorrat: string[];
  rezepte: Rezept[];
  fehler: string | null;
  istFavorit: (r: Rezept) => boolean;
  onFavorit: (r: Rezept) => void;
  onKochen: (r: Rezept) => void;
  onZurueck: () => void;
  onNeu: (zutaten: string[]) => void;
}) {
  const [weg, setWeg] = useState<string[]>([]);
  const da = p.vorrat.filter((z) => !weg.includes(z));

  return (
    <div className="min-h-dvh pb-10">
      <header className="bg-salbei-300 px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-6">
        <div className="mx-auto max-w-2xl">
          <Zurueck onClick={p.onZurueck} text="Kühlschrank" />
          <Titel className="mt-2 text-4xl">Das geht sofort</Titel>

          <section aria-labelledby="erkannt" className="mt-5">
            <h2 id="erkannt" className="text-lg font-semibold">
              Das ist da
            </h2>
            <p className="leading-snug">Stimmt etwas nicht? Tipp es weg.</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {p.vorrat.map((z) => {
                const drin = da.includes(z);
                return (
                  <button
                    key={z}
                    aria-pressed={drin}
                    onClick={() => setWeg((alt) => (drin ? [...alt, z] : alt.filter((w) => w !== z)))}
                    className={`klebeband flex min-h-11 items-center gap-1.5 px-3.5 text-[1.05rem] ${
                      drin ? "" : "bg-salbei-200! text-tinte-hell line-through"
                    }`}
                  >
                    {z}
                    {drin ? (
                      <X className="size-3.5 opacity-60" aria-hidden />
                    ) : (
                      <Plus className="size-3.5" aria-hidden />
                    )}
                  </button>
                );
              })}
            </div>
            {weg.length > 0 && (
              <button
                onClick={() => p.onNeu(da)}
                disabled={da.length === 0}
                className="mt-4 flex min-h-13 w-full items-center justify-center gap-2 rounded-xl bg-terrakotta px-4 text-lg font-bold text-white hover:bg-terrakotta-dunkel disabled:bg-salbei-200 disabled:text-tinte-hell"
              >
                <RefreshCw className="size-5" aria-hidden />
                {da.length === 0 ? "Lass mindestens eine Zutat drin" : "Neue Rezepte holen"}
              </button>
            )}
          </section>
        </div>
      </header>

      <main className="mx-auto max-w-2xl space-y-4 px-5 pt-6">
        {p.fehler && <Hinweis text={p.fehler} />}
        {p.rezepte.map((r, i) => (
          <RezeptKarte
            key={r.titel + i}
            rezept={r}
            farbe={i}
            vorrat={da}
            istFavorit={p.istFavorit(r)}
            onFavorit={() => p.onFavorit(r)}
            onKochen={() => p.onKochen(r)}
          />
        ))}
        <p className="pt-2 text-sm leading-relaxed text-tinte-hell">
          Die KI kann sich irren. Prüf bei Allergien und beim Haltbarkeitsdatum lieber selbst nach.
        </p>
      </main>
    </div>
  );
}
