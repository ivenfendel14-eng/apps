"use client";

import type { Rezept } from "@/lib/typen";
import { Titel, Zurueck } from "./Bausteine";
import { RezeptKarte } from "./RezeptKarte";

export function FavoritenAnsicht(p: {
  favoriten: Rezept[];
  onFavorit: (r: Rezept) => void;
  onKochen: (r: Rezept) => void;
  onZurueck: () => void;
}) {
  return (
    <div className="min-h-dvh pb-10">
      <header className="bg-salbei-300 px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-6">
        <div className="mx-auto max-w-2xl">
          <Zurueck onClick={p.onZurueck} text="Kühlschrank" />
          <Titel className="mt-2 text-4xl">Deine Favoriten</Titel>
        </div>
      </header>
      <main className="mx-auto max-w-2xl space-y-4 px-5 pt-6">
        {p.favoriten.length === 0 ? (
          <p className="text-lg leading-relaxed">
            Noch keine Favoriten. Tipp bei einem Rezept auf das Herz, dann findest du es hier wieder.
          </p>
        ) : (
          p.favoriten.map((r, i) => (
            <RezeptKarte
              key={r.titel}
              rezept={r}
              farbe={i}
              istFavorit
              onFavorit={() => p.onFavorit(r)}
              onKochen={() => p.onKochen(r)}
            />
          ))
        )}
      </main>
    </div>
  );
}
