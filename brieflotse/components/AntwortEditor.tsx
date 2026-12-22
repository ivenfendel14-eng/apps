"use client";

import { Check, Copy, FileDown, LoaderCircle } from "lucide-react";
import { useState } from "react";
import { findePlatzhalter } from "@/lib/brief";
import { herunterladen, kopieren } from "@/lib/browser";

export default function AntwortEditor({ entwurf }: { entwurf: string }) {
  const [text, setText] = useState(entwurf);
  const [kopiert, setKopiert] = useState(false);
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState("");
  const platzhalter = findePlatzhalter(text);

  async function pdf() {
    setLaedt(true);
    setFehler("");
    try {
      const { erstellePdf } = await import("@/lib/pdf");
      herunterladen((await erstellePdf(text)).output("blob"), "Antwortschreiben.pdf");
    } catch {
      setFehler("Das PDF konnte nicht erstellt werden. Kopiere den Text oder versuche es noch einmal.");
    } finally {
      setLaedt(false);
    }
  }

  return (
    <section aria-labelledby="antwort" className="mt-12 border-t border-linie pt-8">
      <h2 id="antwort" className="text-2xl font-bold">Antwortschreiben</h2>
      <p id="antwort-hilfe" className="mt-1.5 max-w-2xl text-schiefer">
        Lies den Entwurf genau durch und ändere, was nicht stimmt. Lass die Zeile „Betreff:“ stehen, dann passt der Aufbau im PDF.
      </p>

      <textarea value={text} onChange={(e) => setText(e.target.value)} spellCheck lang="de"
        aria-labelledby="antwort" aria-describedby="antwort-hilfe"
        className="mt-4 block h-[34rem] w-full resize-y rounded-lg border border-schiefer/50 bg-white p-4 leading-relaxed sm:p-6" />

      <p role="status" className="mt-3">
        {platzhalter.length > 0
          ? <><strong>Noch ausfüllen:</strong> {platzhalter.join(" ")}</>
          : "Alle Platzhalter sind ausgefüllt."}
      </p>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={pdf} disabled={laedt || !text.trim()} className="knopf-voll">
          {laedt
            ? <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
            : <FileDown className="size-5" aria-hidden="true" />}
          Als DIN-Brief (PDF) herunterladen
        </button>
        <button type="button" className="knopf-rand" onClick={async () => {
          if (await kopieren(text)) {
            setKopiert(true);
            setTimeout(() => setKopiert(false), 2500);
          } else {
            setFehler("Kopieren hat nicht geklappt. Markiere den Text und kopiere ihn von Hand.");
          }
        }}>
          {kopiert ? <Check className="size-5" aria-hidden="true" /> : <Copy className="size-5" aria-hidden="true" />}
          <span aria-live="polite">{kopiert ? "Text kopiert" : "Text kopieren"}</span>
        </button>
      </div>
      {fehler && <p role="alert" className="mt-3 text-rot">{fehler}</p>}
    </section>
  );
}
