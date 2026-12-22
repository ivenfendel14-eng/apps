"use client";

import { ArrowLeft, CircleAlert } from "lucide-react";
import { useEffect, useRef } from "react";

export function Auswahl<T extends string>(p: {
  titel: string;
  wert: T;
  optionen: [T, string][];
  onWahl: (wert: T) => void;
}) {
  return (
    <fieldset>
      <legend className="text-2xl font-bold tracking-tight">{p.titel}</legend>
      <div className="mt-3 flex rounded-xl bg-salbei-100 p-1">
        {p.optionen.map(([wert, name]) => (
          <label
            key={wert}
            className="flex min-h-12 flex-1 cursor-pointer items-center justify-center rounded-lg font-semibold has-checked:bg-salbei-700 has-checked:text-creme has-focus-visible:outline-3 has-focus-visible:outline-terrakotta"
          >
            <input
              type="radio"
              name={p.titel}
              checked={p.wert === wert}
              onChange={() => p.onWahl(wert)}
              className="sr-only"
            />
            {name}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function Hinweis({ text }: { text: string }) {
  return (
    <p role="alert" className="mb-3 flex gap-2.5 rounded-xl bg-terrakotta-hell p-3.5 leading-snug">
      <CircleAlert className="mt-0.5 size-5 shrink-0 text-terrakotta" aria-hidden />
      {text}
    </p>
  );
}

export function Zurueck({ onClick, text = "Zurück" }: { onClick: () => void; text?: string }) {
  return (
    <button onClick={onClick} className="-ml-2 flex min-h-11 items-center gap-2 rounded-full px-2 font-medium">
      <ArrowLeft className="size-5" aria-hidden />
      {text}
    </button>
  );
}

/** Überschrift einer Ansicht. Bekommt beim Öffnen den Fokus, damit Screenreader den Wechsel merken. */
export function Titel({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus({ preventScroll: true }), []);
  return (
    <h1 ref={ref} tabIndex={-1} className={`font-bold tracking-tight text-balance ${className}`}>
      {children}
    </h1>
  );
}
