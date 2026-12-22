"use client";

import { ArrowRight, Check, CircleAlert, Heart } from "lucide-react";
import type { Rezept } from "@/lib/typen";
import { fehlendeZutaten } from "@/lib/zutaten";

const FARBEN = ["bg-terrakotta text-white", "bg-salbei-700 text-creme", "bg-klebeband text-tinte"];

export function RezeptKarte(p: {
  rezept: Rezept;
  farbe: number;
  /** Ohne Vorrat (bei Favoriten) wird kein Abgleich gezeigt */
  vorrat?: string[];
  istFavorit: boolean;
  onFavorit: () => void;
  onKochen: () => void;
}) {
  const { rezept: r } = p;
  const fehlt = p.vorrat ? fehlendeZutaten(r.verwendeteZutaten, p.vorrat) : [];
  const gesamt = r.verwendeteZutaten.length;

  return (
    <article className="flex overflow-hidden rounded-xl border border-linie bg-papier">
      <p className={`flex w-20 shrink-0 flex-col items-center justify-center ${FARBEN[p.farbe % FARBEN.length]}`}>
        <span className="text-4xl leading-none font-bold tracking-tight tabular-nums">{r.zubereitungszeitMinuten}</span>
        <span className="mt-1 font-medium">Min</span>
      </p>
      <div className="min-w-0 grow p-4">
        <div className="flex items-start justify-between gap-2">
          <h2 className="text-xl leading-tight font-bold tracking-tight wrap-anywhere">{r.titel}</h2>
          <button
            onClick={p.onFavorit}
            aria-pressed={p.istFavorit}
            aria-label={`${r.titel} als Favorit merken`}
            className="-mt-2 -mr-2 flex size-11 shrink-0 items-center justify-center rounded-full text-terrakotta hover:bg-terrakotta-hell"
          >
            <Heart className="size-6" fill={p.istFavorit ? "currentColor" : "none"} aria-hidden />
          </button>
        </div>
        <p className="mt-1 text-tinte-hell">{r.schwierigkeit}</p>
        {p.vorrat && (
          <p className={`mt-2 flex items-start gap-1.5 font-semibold ${fehlt.length ? "text-terrakotta" : "text-salbei-700"}`}>
            {fehlt.length ? (
              <CircleAlert className="mt-0.5 size-5 shrink-0" aria-hidden />
            ) : (
              <Check className="mt-0.5 size-5 shrink-0" aria-hidden />
            )}
            {gesamt - fehlt.length} von {gesamt} Zutaten da
            {fehlt.length > 0 && `, es fehlt: ${fehlt.join(", ")}`}
          </p>
        )}
        <p className="mt-2 leading-snug">{r.verwendeteZutaten.join(", ")}</p>
        <button
          onClick={p.onKochen}
          aria-label={`${r.titel} kochen`}
          className="mt-3 flex min-h-11 items-center gap-2 rounded-lg bg-tinte px-4 font-semibold text-creme"
        >
          Jetzt kochen
          <ArrowRight className="size-4" aria-hidden />
        </button>
      </div>
    </article>
  );
}
