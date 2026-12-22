"use client";

import { Pause, Play, Plus, X } from "lucide-react";
import { alsUhr, type useTimer } from "@/lib/timer";

const KNOPF = "flex min-h-12 items-center justify-center gap-1.5 rounded-lg px-3 font-semibold";

export function KuechenTimer({ timer }: { timer: ReturnType<typeof useTimer> }) {
  const { status } = timer;
  const fertig = status === "fertig";

  return (
    <section
      aria-label="Küchen-Timer"
      className={`sticky bottom-0 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] ${
        fertig ? "bg-terrakotta text-white" : "bg-tinte text-creme"
      }`}
    >
      <div className="mx-auto flex min-h-14 max-w-2xl items-center justify-between gap-3">
        {status === "aus" ? (
          <>
            <p className="text-lg font-semibold">Timer</p>
            <div className="flex gap-2">
              {[5, 10, 15].map((m) => (
                <button key={m} onClick={() => timer.starte(m)} className={`${KNOPF} bg-salbei-700`}>
                  {m} Min
                </button>
              ))}
            </div>
          </>
        ) : (
          <>
            <p role="timer" className="text-4xl font-bold tracking-tight tabular-nums">
              {fertig ? "Zeit ist um" : alsUhr(timer.rest)}
            </p>
            <div className="flex gap-2">
              <button
                onClick={timer.plusMinute}
                aria-label="Eine Minute dazu"
                className={`${KNOPF} ${fertig ? "bg-terrakotta-dunkel" : "bg-salbei-700"}`}
              >
                <Plus className="size-4" aria-hidden />1 Min
              </button>
              {!fertig && (
                <button
                  onClick={status === "laeuft" ? timer.pausiere : timer.weiter}
                  aria-label={status === "laeuft" ? "Pause" : "Weiter"}
                  className={`${KNOPF} bg-salbei-700`}
                >
                  {status === "laeuft" ? <Pause className="size-5" aria-hidden /> : <Play className="size-5" aria-hidden />}
                </button>
              )}
              <button
                onClick={timer.stoppe}
                aria-label="Timer beenden"
                className={`${KNOPF} ${fertig ? "bg-white text-terrakotta-dunkel" : "bg-salbei-700"}`}
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
          </>
        )}
      </div>
      <p className="sr-only" role="alert">
        {fertig ? "Der Timer ist abgelaufen." : ""}
      </p>
    </section>
  );
}
