import type { jsPDF } from "jspdf";
import { zerlegeBrief } from "./brief.ts";

const LINKS = 25, RECHTS = 20, UNTEN = 25, ZEILE = 5, GROESSE = 11;
const BREITE = 210 - LINKS - RECHTS;
const INFO_X = 125;

async function ladeSchrift(doc: jsPDF, datei: string, stil: "normal" | "bold") {
  const res = await fetch(`/fonts/${datei}`);
  if (!res.ok) throw new Error("Schrift konnte nicht geladen werden");
  const bytes = new Uint8Array(await res.arrayBuffer());
  let bin = "";
  for (let i = 0; i < bytes.length; i += 8192) bin += String.fromCharCode(...bytes.subarray(i, i + 8192));
  doc.addFileToVFS(datei, btoa(bin));
  doc.addFont(datei, "Brief", stil);
}

/** Erzeugt den Brief nach DIN 5008, Form B. Läuft komplett im Browser. */
export async function erstellePdf(text: string): Promise<jsPDF> {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4", compress: true });
  await Promise.all([
    ladeSchrift(doc, "LiberationSans-Regular.ttf", "normal"),
    ladeSchrift(doc, "LiberationSans-Bold.ttf", "bold"),
  ]);
  doc.setProperties({ title: "Antwortschreiben", creator: "BriefLotse" });
  doc.setFont("Brief", "normal").setFontSize(GROESSE).setTextColor(0);

  let y = 30;
  const teile = zerlegeBrief(text);

  if (teile) {
    // Absender oben rechts
    let ya = 20;
    for (const z of teile.absender) {
      for (const t of doc.splitTextToSize(z, 210 - RECHTS - INFO_X) as string[]) {
        doc.text(t, INFO_X, ya);
        ya += ZEILE;
      }
    }

    // Rücksendezeile im Fenster, darunter die Anschrift
    doc.setFontSize(7);
    const ruecksende = (doc.splitTextToSize(teile.absender.join(", "), 80) as string[])[0];
    doc.text(ruecksende, LINKS, 60);
    doc.setLineWidth(0.1).line(LINKS, 61, LINKS + doc.getTextWidth(ruecksende), 61);
    doc.setFontSize(GROESSE);
    let ye = 66.5;
    for (const z of teile.empfaenger) {
      for (const t of doc.splitTextToSize(z, 80) as string[]) {
        doc.text(t, LINKS, ye);
        ye += ZEILE;
      }
    }

    y = Math.max(103.5, ye + 10);
    if (teile.datum) doc.text(teile.datum, INFO_X, y - 12);

    doc.setFont("Brief", "bold");
    for (const t of doc.splitTextToSize(teile.betreff, BREITE) as string[]) {
      doc.text(t, LINKS, y);
      y += ZEILE;
    }
    doc.setFont("Brief", "normal");
    y += 2 * ZEILE;

    // Falzmarken und Lochmarke
    doc.setDrawColor(150);
    doc.line(4, 105, 8, 105);
    doc.line(4, 210, 8, 210);
    doc.line(4, 148.5, 10, 148.5);
  }

  const neueSeite = () => {
    doc.addPage();
    y = 30;
  };
  const zeilen = (teile?.text ?? text.trim()).split("\n");
  for (let i = 0; i < zeilen.length; i++) {
    const gruss = /^\s*(mit (freundlichen|besten) grüßen|hochachtungsvoll)/i.test(zeilen[i]);
    if (gruss && y + 30 > 297 - UNTEN) neueSeite();
    const umbrochen = zeilen[i].trim() ? (doc.splitTextToSize(zeilen[i], BREITE) as string[]) : [""];
    for (const t of umbrochen) {
      if (y > 297 - UNTEN) {
        if (!t) continue;
        neueSeite();
      }
      if (t) doc.text(t, LINKS, y);
      y += ZEILE;
    }
    if (gruss) {
      // Platz für die Unterschrift
      while (i + 1 < zeilen.length && !zeilen[i + 1].trim()) i++;
      y += 3 * ZEILE;
    }
  }

  const seiten = doc.getNumberOfPages();
  if (seiten > 1) {
    doc.setFontSize(9);
    for (let s = 1; s <= seiten; s++) {
      doc.setPage(s);
      doc.text(`Seite ${s} von ${seiten}`, 210 - RECHTS, 284, { align: "right" });
    }
  }
  return doc;
}
