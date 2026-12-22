"use client";

import { Share, X } from "lucide-react";
import { useSyncExternalStore } from "react";
import { useGespeichert } from "@/lib/speicher";

const istJaNein = (x: unknown): x is boolean => typeof x === "boolean";
const nieAendern = () => () => {};

/** Nur auf dem iPhone oder iPad im Browser, nicht in der installierten App. */
function brauchtHinweis() {
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
  return apple && !window.matchMedia("(display-mode: standalone)").matches;
}

export function IphoneHinweis() {
  const zeigen = useSyncExternalStore(nieAendern, brauchtHinweis, () => false);
  const [weg, setWeg] = useGespeichert("restlos:hinweis-weg", false, istJaNein);
  if (!zeigen || weg) return null;

  return (
    <aside className="mt-4 flex items-start gap-3 rounded-xl bg-salbei-100 py-2 pr-1 pl-4">
      <Share className="mt-2.5 size-5 shrink-0" aria-hidden />
      <p className="grow py-2 leading-snug">
        <span className="font-bold">Als App aufs iPhone:</span> In Safari auf „Teilen“ tippen, dann „Zum Home-Bildschirm“.
      </p>
      <button
        onClick={() => setWeg(true)}
        aria-label="Hinweis schließen"
        className="flex size-11 shrink-0 items-center justify-center rounded-full"
      >
        <X className="size-5" aria-hidden />
      </button>
    </aside>
  );
}
