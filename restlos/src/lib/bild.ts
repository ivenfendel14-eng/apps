const MAX_KANTE = 1568;

/** Das iPhone öffnet manche Fotos (HEIC) nur über ein <img>, nicht über createImageBitmap. */
async function oeffne(datei: File): Promise<{ bild: CanvasImageSource; breite: number; hoehe: number }> {
  try {
    const b = await createImageBitmap(datei, { imageOrientation: "from-image" });
    return { bild: b, breite: b.width, hoehe: b.height };
  } catch {
    const url = URL.createObjectURL(datei);
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      return { bild: img, breite: img.naturalWidth, hoehe: img.naturalHeight };
    } finally {
      URL.revokeObjectURL(url);
    }
  }
}

/** Verkleinert das Foto im Browser. Das spart Datenvolumen und entfernt GPS-Daten aus der Datei. */
export async function verkleinereFoto(datei: File): Promise<string> {
  let quelle: Awaited<ReturnType<typeof oeffne>>;
  try {
    quelle = await oeffne(datei);
  } catch {
    throw new Error("Dieses Bild kann nicht geöffnet werden. Nimm am besten ein JPG oder PNG.");
  }
  const faktor = Math.min(1, MAX_KANTE / Math.max(quelle.breite, quelle.hoehe));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(quelle.breite * faktor));
  canvas.height = Math.max(1, Math.round(quelle.hoehe * faktor));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Dein Browser kann das Foto nicht verarbeiten.");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(quelle.bild, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}
