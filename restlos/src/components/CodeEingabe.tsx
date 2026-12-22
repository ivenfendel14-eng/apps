"use client";

import { KeyRound } from "lucide-react";
import { useState } from "react";
import { Hinweis, Titel } from "./Bausteine";

/** Fragt den Zugangscode ab, wenn der Server einen verlangt. */
export function CodeEingabe(p: { falsch: boolean; onCode: (code: string) => void; onAbbrechen: () => void }) {
  const [code, setCode] = useState("");
  return (
    <main className="flex min-h-dvh flex-col justify-center bg-salbei-300 p-5">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (code.trim()) p.onCode(code.trim());
        }}
        className="mx-auto w-full max-w-sm"
      >
        <KeyRound className="size-9" aria-hidden />
        <Titel className="mt-3 text-3xl">Zugangscode eingeben</Titel>
        <p className="mt-2 mb-5 text-lg leading-snug">
          Echte KI-Rezepte kosten Geld. Darum gibt es einen Code. Das Beispiel geht auch ohne.
        </p>
        {p.falsch && <Hinweis text="Dieser Code stimmt nicht. Prüf ihn und versuch es noch mal." />}
        <label htmlFor="code" className="font-semibold">
          Code
        </label>
        <input
          id="code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          maxLength={200}
          className="mt-1 min-h-12 w-full rounded-xl border border-tinte-hell bg-papier px-4 text-base"
        />
        <button
          disabled={!code.trim()}
          className="mt-4 min-h-13 w-full rounded-xl bg-terrakotta text-lg font-bold text-white disabled:bg-salbei-200 disabled:text-tinte-hell"
        >
          Rezepte finden
        </button>
        <button type="button" onClick={p.onAbbrechen} className="mt-2 min-h-12 w-full font-semibold">
          Abbrechen
        </button>
      </form>
    </main>
  );
}
