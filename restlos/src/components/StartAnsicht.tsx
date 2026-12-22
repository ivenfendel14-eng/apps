"use client";

import { Camera, Heart, ImagePlus, Plus, Refrigerator, X } from "lucide-react";
import { useState } from "react";
import { verkleinereFoto } from "@/lib/bild";
import type { Filter } from "@/lib/typen";
import { MAX_ZUTAT_LAENGE, SCHNELL_TAGS, gleicheZutat, vereine } from "@/lib/zutaten";
import { Auswahl, Hinweis } from "./Bausteine";
import { IphoneHinweis } from "./IphoneHinweis";

interface Props {
  zutaten: string[];
  setZutaten: (neu: string[] | ((alt: string[]) => string[])) => void;
  filter: Filter;
  setFilter: (neu: Filter) => void;
  foto: string | null;
  setFoto: (foto: string | null) => void;
  fehler: string | null;
  setFehler: (text: string | null) => void;
  anzahlFavoriten: number;
  onFavoriten: () => void;
  onBeispiel: () => void;
  onStart: () => void;
}

export function StartAnsicht(p: Props) {
  const [eingabe, setEingabe] = useState("");
  const [liestFoto, setLiestFoto] = useState(false);
  const bereit = (p.zutaten.length > 0 || p.foto !== null) && !liestFoto;

  const hat = (z: string) => p.zutaten.some((v) => gleicheZutat(v, z));
  const entferne = (z: string) => p.setZutaten((alt) => alt.filter((v) => !gleicheZutat(v, z)));
  const wechsle = (z: string) => (hat(z) ? entferne(z) : p.setZutaten((alt) => vereine(alt, [z])));

  const nimmFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const datei = e.target.files?.[0];
    e.target.value = ""; // damit man dasselbe Foto noch mal wählen kann
    if (!datei) return;
    p.setFehler(null);
    setLiestFoto(true);
    try {
      p.setFoto(await verkleinereFoto(datei));
    } catch (f) {
      p.setFehler(f instanceof Error ? f.message : "Das Foto konnte nicht gelesen werden.");
    } finally {
      setLiestFoto(false);
    }
  };

  const fuegeHinzu = (e: React.FormEvent) => {
    e.preventDefault();
    const neue = eingabe.split(/[,;\n]/);
    p.setZutaten((alt) => vereine(alt, neue));
    setEingabe("");
  };

  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="bg-salbei-300 px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-7 lg:sticky lg:top-0 lg:h-dvh lg:overflow-y-auto lg:px-12 lg:pt-8">
        <div className="mx-auto max-w-lg">
          <header className="flex items-center justify-between">
            <p className="text-xl font-bold tracking-tight">Restlos</p>
            <button
              onClick={p.onFavoriten}
              className="flex min-h-11 items-center gap-2 rounded-full px-3 font-medium hover:bg-salbei-200"
            >
              <Heart className="size-5" aria-hidden />
              Favoriten{p.anzahlFavoriten > 0 && ` (${p.anzahlFavoriten})`}
            </button>
          </header>

          <h1 className="mt-4 text-[2.6rem] leading-[0.98] font-bold tracking-tight text-balance lg:text-6xl">
            Koch, was noch da ist.
          </h1>
          <p className="mt-3 max-w-sm text-lg leading-snug">
            Foto vom Kühlschrank machen, 3 Rezepte bekommen. Ohne Einkaufen.
          </p>

          {/* Der Kühlschrank */}
          <section
            aria-label="Dein Kühlschrank"
            className="mt-6 rounded-t-[2rem] rounded-b-xl border-[10px] border-salbei-100 bg-papier shadow-[inset_0_10px_18px_-10px_rgb(36_53_42/0.35)]"
          >
            {p.foto && (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element -- lokales Foto, keine Optimierung nötig */}
                <img src={p.foto} alt="Dein Foto" className="h-52 w-full rounded-t-[1.35rem] object-cover" />
                <button
                  onClick={() => p.setFoto(null)}
                  className="absolute top-3 right-3 flex min-h-11 items-center gap-1.5 rounded-full bg-papier px-4 font-medium"
                >
                  <X className="size-4" aria-hidden />
                  Foto entfernen
                </button>
              </div>
            )}
            <div className={`boeden px-3 ${p.foto ? "min-h-14" : "min-h-42"}`}>
              {p.zutaten.length > 0 ? (
                <ul className="flex flex-wrap gap-x-2">
                  {p.zutaten.map((z) => (
                    <li key={z} className="flex h-14 items-end pb-1">
                      <button
                        onClick={() => entferne(z)}
                        aria-label={`${z} entfernen`}
                        className="klebeband flex h-11 items-center gap-1.5 px-3.5 text-[1.05rem] hover:brightness-95"
                      >
                        {z}
                        <X className="size-3.5 opacity-60" aria-hidden />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="flex h-14 items-center text-tinte-hell">
                  {p.foto ? "Fehlt etwas auf dem Foto? Tipp es dazu." : "Noch leer. Was hast du da?"}
                </p>
              )}
            </div>
          </section>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <label
              htmlFor="kamera"
              className="flex min-h-14 items-center justify-center gap-2 rounded-xl bg-tinte px-3 text-center font-semibold text-creme has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-terrakotta"
            >
              <Camera className="size-5 shrink-0" aria-hidden />
              {liestFoto ? "Moment …" : "Foto machen"}
              <input id="kamera" type="file" accept="image/*" capture="environment" onChange={nimmFoto} className="sr-only" />
            </label>
            <label
              htmlFor="galerie"
              className="flex min-h-14 items-center justify-center gap-2 rounded-xl border-2 border-tinte px-3 text-center font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-terrakotta"
            >
              <ImagePlus className="size-5 shrink-0" aria-hidden />
              Foto hochladen
              <input id="galerie" type="file" accept="image/*" onChange={nimmFoto} className="sr-only" />
            </label>
          </div>
          <button
            onClick={p.onBeispiel}
            className="mt-2 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl font-medium underline decoration-1 underline-offset-4 hover:bg-salbei-200"
          >
            <Refrigerator className="size-5" aria-hidden />
            Beispiel-Kühlschrank laden
          </button>
          <IphoneHinweis />
        </div>
      </div>

      <div className="flex flex-col lg:min-h-dvh">
        <main className="mx-auto w-full max-w-lg grow space-y-8 px-5 py-8 lg:max-w-xl lg:px-10 lg:py-12">
          <section>
            <h2 className="text-2xl font-bold tracking-tight">Was hast du da?</h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {SCHNELL_TAGS.map((z) => {
                const an = hat(z);
                return (
                  <button
                    key={z}
                    onClick={() => wechsle(z)}
                    aria-pressed={an}
                    className={`min-h-11 rounded-full border px-4 font-medium ${
                      an ? "border-salbei-700 bg-salbei-700 text-creme" : "border-linie bg-papier hover:border-salbei-700"
                    }`}
                  >
                    {z}
                  </button>
                );
              })}
            </div>
            <form onSubmit={fuegeHinzu} className="mt-3 flex gap-2">
              <label htmlFor="zutat" className="sr-only">
                Weitere Zutat
              </label>
              <input
                id="zutat"
                value={eingabe}
                onChange={(e) => setEingabe(e.target.value)}
                maxLength={MAX_ZUTAT_LAENGE * 5}
                placeholder="Etwas anderes, z. B. Zucchini"
                autoComplete="off"
                enterKeyHint="done"
                className="min-h-12 min-w-0 grow rounded-xl border border-tinte-hell bg-papier px-4 text-base placeholder:text-tinte-hell"
              />
              <button
                disabled={!eingabe.trim()}
                className="flex min-h-12 items-center gap-1.5 rounded-xl bg-salbei-200 px-4 font-semibold disabled:text-tinte-hell"
              >
                <Plus className="size-5" aria-hidden />
                Dazu
              </button>
            </form>
          </section>

          <Auswahl
            titel="Wie viel Zeit hast du?"
            wert={p.filter.zeit}
            optionen={[
              ["10", "10 Min"],
              ["20", "20 Min"],
              ["egal", "Egal"],
            ]}
            onWahl={(zeit) => p.setFilter({ ...p.filter, zeit })}
          />
          <Auswahl
            titel="Was isst du?"
            wert={p.filter.ernaehrung}
            optionen={[
              ["alles", "Alles"],
              ["vegetarisch", "Vegetarisch"],
              ["vegan", "Vegan"],
            ]}
            onWahl={(ernaehrung) => p.setFilter({ ...p.filter, ernaehrung })}
          />
          <p className="text-sm leading-relaxed text-tinte-hell">
            Dein Foto geht zum Erkennen an die KI von Anthropic. Restlos speichert es nicht. Salz, Pfeffer, Öl und Wasser
            setzen wir voraus.
          </p>
        </main>

        <div className="sticky bottom-0 border-t border-linie bg-creme px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="mx-auto max-w-lg lg:max-w-xl lg:px-10">
            {p.fehler && <Hinweis text={p.fehler} />}
            <button
              onClick={p.onStart}
              disabled={!bereit}
              className="min-h-14 w-full rounded-xl bg-terrakotta text-lg font-bold text-white hover:bg-terrakotta-dunkel disabled:bg-salbei-200 disabled:text-tinte-hell"
            >
              {bereit ? "3 Rezepte finden" : "Erst Foto machen oder Zutat antippen"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
