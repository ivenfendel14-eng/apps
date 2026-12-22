# Restlos

@AGENTS.md

Deutsche Web-App (PWA): Foto vom Kühlschrank rein, 3 Rezepte raus, ohne Einkaufen.
Kein Login, keine Datenbank. Der Server speichert nichts.

## Befehle

- `npm run dev`: Entwicklung auf http://localhost:3000
- `npm run build` und `npm start`: fertige Version (nur hier läuft der Service Worker)
- `npm run lint`: Code prüfen
- `npx tsc --noEmit`: Typen prüfen

## Technik

Next.js 16 (App Router), TypeScript, Tailwind CSS 4, lucide-react, `@anthropic-ai/sdk`.
Standard-Modell ist `claude-sonnet-5-6`, änderbar über `ANTHROPIC_MODEL`.

## Struktur

```
src/app/
  api/recipes/route.ts   KI-Aufruf, Fehlertexte, Bremse gegen zu viele Anfragen
  layout.tsx, page.tsx   Rahmen und Startseite
  manifest.ts            PWA-Daten
  globals.css            Farben, Klebeband- und Kühlschrank-Look
src/components/
  RestlosApp.tsx         Zustand und Wechsel zwischen den Ansichten
  StartAnsicht.tsx       Foto, Schnell-Tags, Filter
  ErgebnisAnsicht.tsx    erkannte Zutaten und 3 Karten
  KochModus.tsx          Schritte zum Abhaken
  KuechenTimer.tsx       Timer-Leiste
  CodeEingabe.tsx        Zugangscode (Server-Variable ZUGANGSCODE)
  IphoneHinweis.tsx      Tipp „Zum Home-Bildschirm“, nur auf iPhone und iPad
  FavoritenAnsicht.tsx, RezeptKarte.tsx, Laden.tsx, Bausteine.tsx
src/lib/
  typen.ts               Datentypen für App und API
  prompt.ts              Anweisung und JSON-Schema für die KI
  pruefung.ts            prüft Anfrage und KI-Antwort
  zutaten.ts             Schnell-Tags und Zutaten-Vergleich
  beispiel.ts            Beispiel-Kühlschrank ohne API
  speicher.ts            localStorage-Hook
  timer.ts, bild.ts      Timer-Logik, Foto verkleinern
public/sw.js             Offline-Cache
```

## So läuft eine Anfrage

1. Der Browser verkleinert das Foto und schickt `{ bild?, zutaten, zeit, ernaehrung }` an `/api/recipes`.
2. Die KI antwortet im festen JSON-Schema aus `prompt.ts`.
3. `findeRegelverstoesse` prüft: genau 3 Rezepte, höchstens 5 Schritte, nur vorhandene Zutaten, Zeit und Ernährung.
4. Bei Fehlern gibt es genau einen zweiten Versuch mit Hinweis auf die Fehler. Danach kommt eine Fehlermeldung.
5. Tippt man Zutaten weg, geht die neue Anfrage ohne Foto raus. Sonst würde die KI das Falsche wieder erkennen.

## Regeln

- Alle Texte auf Deutsch, Du-Form, kurze Sätze.
- Der API-Key bleibt auf dem Server. Nie `NEXT_PUBLIC_` davor setzen.
- Fotos und Zutaten nie loggen.
- Neue Farben nur als Token in `globals.css`.
- localStorage-Schlüssel: `restlos:zutaten`, `restlos:filter`, `restlos:favoriten`, `restlos:code`, `restlos:hinweis-weg`.
- Ändert sich `public/sw.js`, den Namen in `CACHE` hochzählen.

## Ideen zum Erweitern

- Nährwert-Rechner: Kalorien und Eiweiß pro Portion
- Einkaufsliste: „Mit einer Zutat mehr geht auch …“
- Portionen einstellen (jetzt immer 2 Personen)
- Ablaufdaten merken und zuerst verbrauchen
- Allergie-Filter (z. B. ohne Nüsse, ohne Laktose)
- Mehrere Fotos auf einmal
- Rezept teilen oder vorlesen lassen
- Zähler: So viel hast du schon gerettet
