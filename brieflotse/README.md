# BriefLotse

Behördenpost einfach verstehen: Foto machen, Klartext lesen, Frist sehen, Antwort schreiben.

## Starten

1. Node.js installieren (Version 22 oder neuer, https://nodejs.org).
2. Im Projektordner ein Terminal öffnen:
   ```
   npm install
   npm run dev
   ```
3. http://localhost:3000 öffnen und „Demo-Brief testen“ drücken. Das geht ohne API-Key.

## Echte Briefe auswerten

1. `.env.example` kopieren und die Kopie `.env.local` nennen.
2. Bei `ANTHROPIC_API_KEY=` den eigenen Key eintragen (https://platform.claude.com).
3. `npm run dev` neu starten.

Den Key niemals auf GitHub hochladen. `.env.local` ist dafür schon in `.gitignore`.

Mehr zu Aufbau und Datenschutz steht in `CLAUDE.md`.
Hinweis: Die KI-Auswertung ersetzt keine Rechtsberatung.
