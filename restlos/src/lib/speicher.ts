"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Kleiner localStorage-Speicher für React.
 * Geht localStorage nicht (privater Modus, voll), bleiben die Daten bis zum Neuladen im Speicher.
 */
const werte = new Map<string, unknown>();
const hoerer = new Set<() => void>();

function abonniere(rueckruf: () => void) {
  hoerer.add(rueckruf);
  return () => {
    hoerer.delete(rueckruf);
  };
}

function lies<T>(schluessel: string, standard: T, istGueltig: (x: unknown) => x is T): T {
  if (!werte.has(schluessel)) {
    let wert = standard;
    try {
      const roh = localStorage.getItem(schluessel);
      const daten: unknown = roh === null ? null : JSON.parse(roh);
      if (istGueltig(daten)) wert = daten;
    } catch {
      // kaputte oder gesperrte Daten: Standard nehmen
    }
    werte.set(schluessel, wert);
  }
  return werte.get(schluessel) as T;
}

/** `standard` und `istGueltig` müssen außerhalb der Komponente stehen, damit sie stabil bleiben. */
export function useGespeichert<T>(schluessel: string, standard: T, istGueltig: (x: unknown) => x is T) {
  const wert = useSyncExternalStore(
    abonniere,
    () => lies(schluessel, standard, istGueltig),
    () => standard,
  );

  const setze = useCallback(
    (neu: T | ((alt: T) => T)) => {
      const alt = lies(schluessel, standard, istGueltig);
      const naechster = typeof neu === "function" ? (neu as (alt: T) => T)(alt) : neu;
      werte.set(schluessel, naechster);
      try {
        localStorage.setItem(schluessel, JSON.stringify(naechster));
      } catch {
        // nicht schlimm, siehe oben
      }
      hoerer.forEach((h) => h());
    },
    [schluessel, standard, istGueltig],
  );

  return [wert, setze] as const;
}
