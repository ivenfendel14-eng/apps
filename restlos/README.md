# Restlos

Foto vom Kühlschrank machen, 3 Rezepte bekommen. Ohne Einkaufen.

## Starten

Du brauchst [Node.js](https://nodejs.org) ab Version 22.

1. Terminal im Ordner `restlos` öffnen
2. `npm install`
3. `npm run dev`
4. http://localhost:3000 öffnen und auf „Beispiel-Kühlschrank laden“ tippen

Bis hier geht alles ohne API-Key.

## Echte Rezepte mit KI

1. Key auf https://platform.claude.com erstellen
2. `.env.example` kopieren und die Kopie `.env.local` nennen
3. Den Key dort eintragen
4. `npm run dev` neu starten

## Online stellen

- Build: `npm install && npm run build`, Start: `npm start`
- `ANTHROPIC_API_KEY` beim Anbieter als Umgebungsvariable eintragen, nie in GitHub hochladen
- `ZUGANGSCODE` genauso eintragen, mit einem langen eigenen Code. Nur wer ihn kennt, bekommt echte KI-Rezepte
- Jede Anfrage kostet Geld auf deinem Key. Die App bremst bei 20 Anfragen in 10 Minuten pro Person. Setz trotzdem in der Claude Console ein Ausgabenlimit.
- Kamera, Installieren und Offline-Modus brauchen `https`

## Aufs iPhone

1. Den Link in Safari öffnen
2. „Teilen“ und dann „Zum Home-Bildschirm“ antippen
3. Ab jetzt über das neue Symbol öffnen. Favoriten aus Safari wandern nicht mit
