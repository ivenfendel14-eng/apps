"use client";

import { CircleCheck } from "lucide-react";
import { useEffect, useRef } from "react";
import type { BriefAnalyse } from "@/lib/types";
import Ampel from "./Ampel";
import AntwortEditor from "./AntwortEditor";
import FristenKarte from "./FristenKarte";

const FRAGEN = ["Was wollen die?", "Was muss ich tun?", "Was passiert, wenn ich nichts tue?"];

export default function Ergebnis({ analyse, demo }: { analyse: BriefAnalyse; demo: boolean }) {
  const titel = useRef<HTMLHeadingElement>(null);
  useEffect(() => titel.current?.focus({ preventScroll: true }), []);

  return (
    <div>
      {demo && (
        <p className="mb-6 rounded-lg bg-nebel px-4 py-3">
          Das ist ein erfundener Demo-Brief. Er zeigt dir, wie eine Auswertung aussieht.
        </p>
      )}
      <Ampel stufe={analyse.dringlichkeit} />
      <h1 ref={titel} tabIndex={-1}
        className="mt-4 text-3xl font-bold leading-tight tracking-tight text-balance outline-none sm:text-4xl">
        {analyse.betreff}
      </h1>
      <p className="mt-1.5 text-lg text-schiefer">Von: {analyse.absender}</p>

      <div className="mt-8 grid items-start gap-8 md:grid-cols-[1.1fr_1fr] md:gap-10">
        <section aria-labelledby="klartext" className="order-2 md:order-1">
          <h2 id="klartext" className="text-2xl font-bold">Im Klartext</h2>
          <ul className="mt-3 divide-y divide-linie border-y border-linie">
            {analyse.zusammenfassung.map((satz, i) => (
              <li key={i} className="flex gap-3.5 py-4">
                <CircleCheck className="mt-0.5 size-6 shrink-0 text-lotse" aria-hidden="true" />
                <div>
                  <h3 className="font-bold">{FRAGEN[i]}</h3>
                  <p className="mt-0.5 text-lg">{satz}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
        <div className="order-1 md:order-2">
          <FristenKarte analyse={analyse} />
        </div>
      </div>

      {analyse.handlungsbedarf && analyse.antwortEntwurf ? (
        <AntwortEditor entwurf={analyse.antwortEntwurf} />
      ) : (
        <section className="mt-12 border-t border-linie pt-8">
          <h2 className="text-2xl font-bold">Antwortschreiben</h2>
          <p className="mt-2 text-lg">
            {analyse.handlungsbedarf
              ? "Für diesen Brief gibt es keinen Entwurf. Was du tun musst, steht oben im Klartext."
              : "Du musst auf diesen Brief nicht antworten. Hebe ihn trotzdem auf."}
          </p>
        </section>
      )}
    </div>
  );
}
