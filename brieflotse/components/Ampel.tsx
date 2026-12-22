import type { Dringlichkeit } from "@/lib/types";

const STUFEN: { stufe: Dringlichkeit; farbe: string; text: string }[] = [
  { stufe: "hoch", farbe: "bg-[#ff5a4d]", text: "Dringend: jetzt handeln" },
  { stufe: "mittel", farbe: "bg-gelb", text: "Bald erledigen" },
  { stufe: "niedrig", farbe: "bg-gruen", text: "Keine Eile" },
];

export default function Ampel({ stufe }: { stufe: Dringlichkeit }) {
  return (
    <p className="flex items-center gap-3 text-lg font-bold">
      <span className="flex gap-1.5 rounded-full bg-tinte p-1.5" aria-hidden="true">
        {STUFEN.map((s) => (
          <span key={s.stufe} className={`size-4 rounded-full ${s.stufe === stufe ? s.farbe : "bg-white/15"}`} />
        ))}
      </span>
      <span className="sr-only">Dringlichkeit {stufe}: </span>
      {STUFEN.find((s) => s.stufe === stufe)!.text}
    </p>
  );
}
