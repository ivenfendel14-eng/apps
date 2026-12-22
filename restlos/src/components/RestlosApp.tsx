"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BEISPIEL } from "@/lib/beispiel";
import { istRezeptAntwort, istRezeptListe } from "@/lib/pruefung";
import { useGespeichert } from "@/lib/speicher";
import type { Filter, Rezept, RezeptAnfrage, RezeptAntwort } from "@/lib/typen";
import { vereine } from "@/lib/zutaten";
import { CodeEingabe } from "./CodeEingabe";
import { ErgebnisAnsicht } from "./ErgebnisAnsicht";
import { FavoritenAnsicht } from "./FavoritenAnsicht";
import { KochModus } from "./KochModus";
import { Laden } from "./Laden";
import { StartAnsicht } from "./StartAnsicht";

type Ansicht = "start" | "ergebnis" | "favoriten" | "kochen";

interface Ergebnis {
  /** Alles, was da ist: erkannt auf dem Foto plus selbst angetippt */
  vorrat: string[];
  rezepte: Rezept[];
  /** Wird bei jedem neuen Ergebnis hochgezählt, damit die Ansicht frisch startet */
  nummer: number;
}

const KEINE_ZUTATEN: string[] = [];
const KEINE_FAVORITEN: Rezept[] = [];
const STANDARD_FILTER: Filter = { zeit: "egal", ernaehrung: "alles" };

const istZutatenListe = (x: unknown): x is string[] => Array.isArray(x) && x.every((z) => typeof z === "string");
const istText = (x: unknown): x is string => typeof x === "string";
const istFilter = (x: unknown): x is Filter => {
  const f = x as Filter | null;
  return (
    typeof f === "object" &&
    f !== null &&
    ["10", "20", "egal"].includes(f.zeit) &&
    ["alles", "vegetarisch", "vegan"].includes(f.ernaehrung)
  );
};

export function RestlosApp() {
  const [zutaten, setZutaten] = useGespeichert("restlos:zutaten", KEINE_ZUTATEN, istZutatenListe);
  const [filter, setFilter] = useGespeichert("restlos:filter", STANDARD_FILTER, istFilter);
  const [favoriten, setFavoriten] = useGespeichert("restlos:favoriten", KEINE_FAVORITEN, istRezeptListe);

  const [code, setCode] = useGespeichert("restlos:code", "", istText);

  /** Suche, die auf einen Zugangscode wartet */
  const [wartet, setWartet] = useState<{ liste: string[]; bildUrl: string | null; falsch: boolean } | null>(null);
  const [ansicht, setAnsicht] = useState<Ansicht>("start");
  const [foto, setFoto] = useState<string | null>(null);
  const [ergebnis, setErgebnis] = useState<Ergebnis | null>(null);
  const [kochRezept, setKochRezept] = useState<Rezept | null>(null);
  const [laedt, setLaedt] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);
  const abbruch = useRef<AbortController | null>(null);

  // Die Zurück-Taste vom Handy soll in der App zurückgehen und sie nicht schließen.
  useEffect(() => {
    // Nach dem Neuladen steht die App wieder am Start. Der Verlauf muss dazu passen.
    // Next.js legt eigene Daten im Verlauf ab, die müssen erhalten bleiben.
    window.history.replaceState({ ...window.history.state, restlos: "start" }, "");
    const zurueckTaste = (e: PopStateEvent) => {
      abbruch.current?.abort();
      setFehler(null);
      setWartet(null);
      setAnsicht((e.state as { restlos?: Ansicht } | null)?.restlos ?? "start");
    };
    window.addEventListener("popstate", zurueckTaste);
    return () => window.removeEventListener("popstate", zurueckTaste);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [ansicht, laedt]);

  const gehe = useCallback((ziel: Ansicht) => {
    window.history.pushState({ restlos: ziel }, "");
    setFehler(null);
    setAnsicht(ziel);
  }, []);
  const zurueck = useCallback(() => window.history.back(), []);

  const zeigeErgebnis = (antwort: RezeptAntwort, eigene: string[]) => {
    setErgebnis((alt) => ({
      vorrat: vereine(eigene, antwort.erkannteZutaten),
      rezepte: antwort.rezepte,
      nummer: (alt?.nummer ?? 0) + 1,
    }));
    if (ansicht !== "ergebnis") gehe("ergebnis");
  };

  const findeRezepte = async (liste: string[], bildUrl: string | null, zugang = code) => {
    abbruch.current?.abort();
    const steuerung = new AbortController();
    abbruch.current = steuerung;
    setFehler(null);
    setWartet(null);
    setLaedt(true);

    const anfrage: RezeptAnfrage = { zutaten: liste, ...filter };
    if (bildUrl) anfrage.bild = { mediaType: "image/jpeg", daten: bildUrl.slice(bildUrl.indexOf(",") + 1) };

    try {
      const antwort = await fetch("/api/recipes", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Zugangscode": encodeURIComponent(zugang) },
        body: JSON.stringify(anfrage),
        signal: steuerung.signal,
      });
      const daten: unknown = await antwort.json().catch(() => null);
      if (steuerung.signal.aborted) return;
      if (antwort.ok && istRezeptAntwort(daten)) {
        zeigeErgebnis(daten, liste);
      } else if (antwort.status === 401) {
        setWartet({ liste, bildUrl, falsch: zugang !== "" });
      } else {
        const text = (daten as { fehler?: unknown } | null)?.fehler;
        setFehler(typeof text === "string" ? text : "Das hat nicht geklappt. Versuch es gleich noch mal.");
      }
    } catch {
      if (!steuerung.signal.aborted) setFehler("Keine Verbindung. Prüf dein Internet und versuch es noch mal.");
    } finally {
      if (abbruch.current === steuerung) {
        abbruch.current = null;
        setLaedt(false);
      }
    }
  };

  const ladeBeispiel = () => {
    setFoto(null);
    setFilter(STANDARD_FILTER);
    setZutaten(BEISPIEL.erkannteZutaten);
    zeigeErgebnis(BEISPIEL, []);
  };

  const istFavorit = (r: Rezept) => favoriten.some((f) => f.titel === r.titel);
  const wechsleFavorit = (r: Rezept) =>
    setFavoriten((alt) => (alt.some((f) => f.titel === r.titel) ? alt.filter((f) => f.titel !== r.titel) : [r, ...alt]));
  const koche = (r: Rezept) => {
    setKochRezept(r);
    gehe("kochen");
  };

  if (laedt) return <Laden foto={foto} onAbbrechen={() => abbruch.current?.abort()} />;

  if (wartet) {
    return (
      <CodeEingabe
        falsch={wartet.falsch}
        onAbbrechen={() => setWartet(null)}
        onCode={(neu) => {
          setCode(neu);
          void findeRezepte(wartet.liste, wartet.bildUrl, neu);
        }}
      />
    );
  }

  if (ansicht === "kochen" && kochRezept) {
    return (
      <KochModus
        rezept={kochRezept}
        istFavorit={istFavorit(kochRezept)}
        onFavorit={() => wechsleFavorit(kochRezept)}
        onZurueck={zurueck}
      />
    );
  }

  if (ansicht === "ergebnis" && ergebnis) {
    return (
      <ErgebnisAnsicht
        key={ergebnis.nummer}
        vorrat={ergebnis.vorrat}
        rezepte={ergebnis.rezepte}
        fehler={fehler}
        istFavorit={istFavorit}
        onFavorit={wechsleFavorit}
        onKochen={koche}
        onZurueck={zurueck}
        onNeu={(liste) => {
          // Ohne Foto neu fragen, sonst würde die KI das Falsche wieder erkennen.
          setFoto(null);
          setZutaten(liste);
          void findeRezepte(liste, null);
        }}
      />
    );
  }

  if (ansicht === "favoriten") {
    return <FavoritenAnsicht favoriten={favoriten} onFavorit={wechsleFavorit} onKochen={koche} onZurueck={zurueck} />;
  }

  return (
    <StartAnsicht
      zutaten={zutaten}
      setZutaten={setZutaten}
      filter={filter}
      setFilter={setFilter}
      foto={foto}
      setFoto={setFoto}
      fehler={fehler}
      setFehler={setFehler}
      anzahlFavoriten={favoriten.length}
      onFavoriten={() => gehe("favoriten")}
      onBeispiel={ladeBeispiel}
      onStart={() => void findeRezepte(zutaten, foto)}
    />
  );
}
