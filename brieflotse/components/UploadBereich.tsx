"use client";

import { AlertCircle, Camera, ImageUp, ShieldCheck, X } from "lucide-react";
import { useRef, useState } from "react";

interface Props {
  bild: string | null;
  fehler: string | null;
  codeNoetig: boolean;
  onBild: (datei: File) => void;
  onEntfernen: () => void;
  onAnalysieren: (code?: string) => void;
  onDemo: () => void;
}

export default function UploadBereich({ bild, fehler, codeNoetig, onBild, onEntfernen, onAnalysieren, onDemo }: Props) {
  const kamera = useRef<HTMLInputElement>(null);
  const galerie = useRef<HTMLInputElement>(null);
  const [ziehen, setZiehen] = useState(false);

  const gewaehlt = (e: React.ChangeEvent<HTMLInputElement>) => {
    const datei = e.target.files?.[0];
    e.target.value = ""; // damit dasselbe Bild noch einmal gewählt werden kann
    if (datei) onBild(datei);
  };

  return (
    <div className="grid gap-8 md:grid-cols-2 md:gap-14">
      <div>
        <h1 className="text-4xl font-bold leading-[1.1] tracking-tight text-balance sm:text-5xl">
          Was will das Amt von mir?
        </h1>
        <p className="mt-4 max-w-md text-lg text-schiefer">
          Mach ein Foto von deinem Brief. Du bekommst drei einfache Sätze, den Stichtag und ein fertiges Antwortschreiben.
        </p>
        <button type="button" onClick={onDemo}
          className="knopf-rand mt-5">
          Demo-Brief testen
        </button>
      </div>

      <section aria-label="Brief hochladen">
        {fehler && (
          <div role="alert" className="mb-4 flex gap-3 rounded-lg bg-[#fcebea] p-4 text-[#7d1a14]">
            <AlertCircle className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            <p>{fehler}</p>
          </div>
        )}

        <div
          onDragOver={(e) => { e.preventDefault(); setZiehen(true); }}
          onDragLeave={() => setZiehen(false)}
          onDrop={(e) => {
            e.preventDefault();
            setZiehen(false);
            const datei = e.dataTransfer.files[0];
            if (datei) onBild(datei);
          }}
          className={`rounded-xl border-2 p-5 sm:p-6 ${ziehen ? "border-lotse bg-nebel" : "border-dashed border-schiefer/40"}`}
        >
          {bild ? (
            <div className="flex items-start gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={bild} alt="Vorschau von deinem Brief"
                className="max-h-56 w-32 rounded border border-linie object-contain object-top sm:w-40" />
              <div>
                <p className="font-semibold">Ist alles gut lesbar?</p>
                <p className="mt-1 text-schiefer">Wichtig sind das Datum und der Text zur Frist.</p>
                <button type="button" onClick={onEntfernen}
                  className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-1.5 font-semibold text-lotse underline underline-offset-4">
                  <X className="size-4" aria-hidden="true" /> Anderes Bild
                </button>
              </div>
            </div>
          ) : (
            <div className="grid gap-3">
              <button type="button" onClick={() => kamera.current?.click()} className="knopf-voll min-h-14 pointer-fine:hidden">
                <Camera className="size-5" aria-hidden="true" /> Brief fotografieren
              </button>
              <button type="button" onClick={() => galerie.current?.click()}
                className="knopf-rand min-h-14 pointer-fine:min-h-32 pointer-fine:flex-col">
                <ImageUp className="size-5 pointer-fine:size-7" aria-hidden="true" /> Bild auswählen
              </button>
              <p className="text-center text-base text-schiefer">
                JPG, PNG oder WEBP<span className="hidden pointer-fine:inline">. Du kannst das Bild auch hierher ziehen.</span>
              </p>
            </div>
          )}
          <input ref={kamera} type="file" accept="image/*" capture="environment" onChange={gewaehlt}
            className="hidden" aria-label="Foto aufnehmen" />
          <input ref={galerie} type="file" accept="image/jpeg,image/png,image/webp" onChange={gewaehlt}
            className="hidden" aria-label="Bild auswählen" />
        </div>

        {bild && (
          <form onSubmit={(e) => {
            e.preventDefault();
            const code = new FormData(e.currentTarget).get("code");
            onAnalysieren(typeof code === "string" ? code.trim() : undefined);
          }}>
            {codeNoetig && (
              <label className="mt-4 block font-semibold">
                Zugangscode
                <input name="code" type="password" required autoComplete="current-password"
                  className="mt-1.5 block min-h-12 w-full rounded-lg border border-schiefer/50 bg-white px-4 font-normal" />
              </label>
            )}
            <button type="submit" className="knopf-voll mt-4 min-h-14 w-full text-lg">
              Brief jetzt analysieren
            </button>
          </form>
        )}

        <div className="mt-5 flex gap-3 rounded-lg bg-nebel p-4">
          <ShieldCheck className="mt-0.5 size-6 shrink-0 text-lotse" aria-hidden="true" />
          <div>
            <p>
              <strong>Datenschutz-Modus:</strong> Dein Dokument wird nur zur Analyse verarbeitet und nicht gespeichert.
            </p>
            <details className="mt-1 text-base text-schiefer">
              <summary className="cursor-pointer py-1 underline underline-offset-4">Was passiert mit dem Bild?</summary>
              <p className="mt-1">
                BriefLotse selbst speichert nichts. Zum Auswerten geht das Bild an die KI-Firma Anthropic in den USA.
                Dort gelten eigene Regeln, wie lange Daten bleiben. Wenn du die Seite schließt, ist hier alles weg.
              </p>
            </details>
          </div>
        </div>
      </section>
    </div>
  );
}
