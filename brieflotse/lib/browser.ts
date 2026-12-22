const MAX_KANTE = 2000;

/** Verkleinert das Foto im Browser. Dabei fallen auch Metadaten wie der Standort weg. */
export async function bildVorbereiten(datei: File): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(datei.type)) {
    throw new Error("Dieses Format geht nicht. Nimm bitte ein Bild als JPG, PNG oder WEBP.");
  }
  if (datei.size > 25 * 1024 * 1024) {
    throw new Error("Das Bild ist größer als 25 MB. Nimm bitte ein kleineres.");
  }
  const url = URL.createObjectURL(datei);
  try {
    const bild = new Image();
    bild.src = url;
    await bild.decode();
    const f = Math.min(1, MAX_KANTE / Math.max(bild.naturalWidth, bild.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bild.naturalWidth * f);
    canvas.height = Math.round(bild.naturalHeight * f);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bild, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.88);
  } catch {
    throw new Error("Das Bild lässt sich nicht öffnen. Mach bitte ein neues Foto.");
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function herunterladen(inhalt: Blob, name: string) {
  const url = URL.createObjectURL(inhalt);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** Geht auch ohne https, z. B. beim Testen im WLAN auf dem iPad. */
export async function kopieren(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const feld = document.createElement("textarea");
    feld.value = text;
    feld.style.position = "fixed";
    feld.style.opacity = "0";
    document.body.appendChild(feld);
    feld.select();
    const ok = document.execCommand("copy");
    feld.remove();
    return ok;
  }
}
