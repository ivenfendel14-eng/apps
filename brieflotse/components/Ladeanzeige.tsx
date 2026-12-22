"use client";

import { useEffect, useState } from "react";

const SCHRITTE = ["Lese Dokument...", "Prüfe Fristen...", "Übersetze Amtsdeutsch...", "Schreibe Antwort..."];

export default function Ladeanzeige({ bild, onAbbrechen }: { bild: string | null; onAbbrechen: () => void }) {
  const [sekunden, setSekunden] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setSekunden((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);
  // Bei der Demo reichen die ersten zwei Schritte, sonst läuft es langsamer durch.
  const schritt = Math.min(Math.floor(sekunden / (bild ? 5 : 1.4)), SCHRITTE.length - 1);

  return (
    <div className="mx-auto flex max-w-sm flex-col items-center py-8 text-center">
      <div className="relative h-60 w-44 overflow-hidden rounded border border-linie bg-white" aria-hidden="true">
        {bild ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={bild} alt="" className="size-full object-cover object-top opacity-60" />
        ) : (
          <div className="space-y-2.5 p-5">
            {[45, 60, 0, 85, 100, 95, 100, 70, 0, 100, 90, 55].map((b, i) => (
              <div key={i} className="h-1.5 rounded-full bg-linie" style={{ width: `${b}%` }} />
            ))}
          </div>
        )}
        <div className="lesezeile absolute inset-x-0 h-1 bg-lotse shadow-[0_0_0_10px_rgb(28_79_130/0.14)]" />
      </div>
      <p role="status" className="mt-8 text-2xl font-bold">{SCHRITTE[schritt]}</p>
      <p className="mt-1 text-schiefer">
        {sekunden > 25 ? "Das dauert heute etwas länger. Bleib bitte auf der Seite." : "Das dauert meist unter einer Minute."}
      </p>
      <button type="button" onClick={onAbbrechen} className="knopf-rand mt-6">Abbrechen</button>
    </div>
  );
}
