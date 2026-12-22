"use client";

import { LoaderCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Titel } from "./Bausteine";

export function Laden({ foto, onAbbrechen }: { foto: string | null; onAbbrechen: () => void }) {
  const [sekunden, setSekunden] = useState(0);
  useEffect(() => {
    const takt = setInterval(() => setSekunden((s) => s + 1), 1000);
    return () => clearInterval(takt);
  }, []);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-salbei-300 p-6 text-center">
      {foto && (
        // eslint-disable-next-line @next/next/no-img-element -- lokales Foto
        <img src={foto} alt="" className="h-64 w-56 rounded-t-[2rem] rounded-b-xl border-[10px] border-salbei-100 object-cover" />
      )}
      <LoaderCircle className="size-10 animate-spin" aria-hidden />
      <div role="status">
        <Titel className="text-3xl">{foto ? "Ich schau mir dein Foto an" : "Ich suche 3 Rezepte"}</Titel>
        <p className="mt-2 text-lg">
          {sekunden < 20 ? "Das dauert meist ein paar Sekunden." : "Es dauert etwas länger. Gleich geht es weiter."}
        </p>
      </div>
      <button onClick={onAbbrechen} className="min-h-12 rounded-xl border-2 border-tinte px-6 font-semibold">
        Abbrechen
      </button>
    </main>
  );
}
