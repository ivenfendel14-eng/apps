"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type TimerStatus = "aus" | "laeuft" | "pause" | "fertig";

/** Findet eine Zeitangabe im Schritt: "8 bis 10 Minuten" ergibt 8. */
export function minutenImText(text: string): number | null {
  const treffer = text.match(/(\d{1,3})(?:\s*(?:-|–|bis)\s*\d{1,3})?\s*(?:Minuten?|Min)\b/i);
  const minuten = treffer ? Number(treffer[1]) : 0;
  return minuten > 0 ? minuten : null;
}

export function alsUhr(sekunden: number): string {
  return `${Math.floor(sekunden / 60)}:${String(sekunden % 60).padStart(2, "0")}`;
}

function klingel(ctx: AudioContext) {
  for (let i = 0; i < 6; i++) {
    const start = ctx.currentTime + i * 0.45;
    const ton = ctx.createOscillator();
    const laut = ctx.createGain();
    ton.frequency.value = i % 2 ? 1047 : 784;
    laut.gain.setValueAtTime(0.0001, start);
    laut.gain.exponentialRampToValueAtTime(0.4, start + 0.02);
    laut.gain.exponentialRampToValueAtTime(0.0001, start + 0.38);
    ton.connect(laut).connect(ctx.destination);
    ton.start(start);
    ton.stop(start + 0.4);
  }
}

/** Rechnet mit der Uhrzeit statt mit Ticks. So stimmt er auch, wenn das Handy kurz im Hintergrund war. */
export function useTimer() {
  const [status, setStatus] = useState<TimerStatus>("aus");
  const [rest, setRest] = useState(0);
  const ende = useRef(0);
  const audio = useRef<AudioContext | null>(null);

  useEffect(() => {
    if (status !== "laeuft") return;
    const pruefe = () => {
      const s = Math.max(0, Math.ceil((ende.current - Date.now()) / 1000));
      setRest(s);
      if (s > 0) return;
      setStatus("fertig");
      navigator.vibrate?.([400, 200, 400, 200, 400]);
      if (audio.current) klingel(audio.current);
    };
    const takt = setInterval(pruefe, 250);
    document.addEventListener("visibilitychange", pruefe);
    return () => {
      clearInterval(takt);
      document.removeEventListener("visibilitychange", pruefe);
    };
  }, [status]);

  useEffect(
    () => () => {
      void audio.current?.close();
      audio.current = null;
    },
    [],
  );

  const laufeFuer = useCallback((sekunden: number) => {
    // Ton geht auf dem Handy nur, wenn er beim Antippen freigeschaltet wird.
    try {
      // iPhone: Der Timer soll auch klingeln, wenn der Stummschalter an ist.
      const sitzung = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
      if (sitzung) sitzung.type = "playback";
      audio.current ??= new AudioContext();
      void audio.current.resume();
    } catch {
      // ohne Ton weiter
    }
    ende.current = Date.now() + sekunden * 1000;
    setRest(sekunden);
    setStatus("laeuft");
  }, []);

  return {
    status,
    rest,
    starte: useCallback((minuten: number) => laufeFuer(minuten * 60), [laufeFuer]),
    pausiere: useCallback(() => {
      setRest(Math.max(1, Math.ceil((ende.current - Date.now()) / 1000)));
      setStatus("pause");
    }, []),
    weiter: () => laufeFuer(rest),
    plusMinute: () => {
      if (status === "pause") setRest(rest + 60);
      else laufeFuer(rest + 60);
    },
    stoppe: useCallback(() => {
      setStatus("aus");
      setRest(0);
    }, []),
  };
}
