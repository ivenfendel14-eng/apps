/** Zerlegt den Brieftext in die Teile, die ein DIN-Brief braucht. */
export interface BriefTeile {
  absender: string[];
  empfaenger: string[];
  datum: string;
  betreff: string;
  text: string;
}

/** Gibt null zurück, wenn der Aufbau nicht passt. Dann druckt pdf.ts den Text einfach so. */
export function zerlegeBrief(roh: string): BriefTeile | null {
  const zeilen = roh.replace(/\r\n?/g, "\n").trim().split("\n");
  const b = zeilen.findIndex((z) => /^\s*betreff\s*:/i.test(z));
  if (b < 1) return null;

  const bloecke = zeilen.slice(0, b).join("\n").split(/\n\s*\n/)
    .map((x) => x.split("\n").map((z) => z.trim()).filter(Boolean))
    .filter((x) => x.length > 0);

  let datum = "";
  const letzter = bloecke[bloecke.length - 1];
  if (letzter?.length === 1 && /\d{1,2}\.\s*\S+\s*\d{4}|\[Datum\]/i.test(letzter[0])) {
    datum = letzter[0];
    bloecke.pop();
  }
  if (bloecke.length < 2) return null;

  // Der Betreff kann über mehrere Zeilen gehen, bis zur nächsten Leerzeile.
  let ende = b + 1;
  while (ende < zeilen.length && zeilen[ende].trim()) ende++;
  const betreff = zeilen.slice(b, ende).join(" ").replace(/^\s*betreff\s*:\s*/i, "").trim();

  return {
    absender: bloecke[0],
    empfaenger: bloecke.slice(1).flat(),
    datum,
    betreff,
    text: zeilen.slice(ende).join("\n").trim(),
  };
}

export const findePlatzhalter = (text: string) => [...new Set(text.match(/\[[^\]\n]+\]/g) ?? [])];
