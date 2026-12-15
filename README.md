# DaNie AI

Moderne, gastbasierte KI-Chatoberfläche. Es ist kein Supabase-Konto und keine Chat-Datenbank erforderlich. Gast-Unterhaltungen bleiben nur im aktuellen Browser und werden nicht gespeichert.

## KI-Anbindung

DaNie AI verwendet **Google Gemini** über einen serverseitigen Cloudflare Worker. Standardmodell: `gemini-2.5-flash`.

- Der Browser sendet Chatnachrichten an den Worker.
- Der Worker ruft die Gemini API auf.
- Der API-Schlüssel bleibt als Cloudflare Worker Secret auf dem Server und gehört niemals in GitHub, `index.html` oder `config.js`.
- Ein GET-Aufruf der Worker-Adresse liefert einen Health-Check.

## Kosten und Kontoverwaltung

Google bietet für ausgewählte Gemini-Modelle eine kostenlose API-Stufe mit Limits. Verfügbarkeit und Kontingente können sich ändern; die kostenlose Stufe ist nicht unbegrenzt. Google weist darauf hin, dass Inhalte der kostenlosen Stufe zur Verbesserung von Produkten verwendet werden können. Ein erwachsener Elternteil/Erziehungsberechtigter muss das Entwicklerkonto und den API-Schlüssel verwalten und die Bedingungen prüfen.

## Einrichtung durch einen Erwachsenen

1. Einen Cloudflare Worker mit `worker/index.js` bereitstellen. `wrangler.toml` ist enthalten.
2. In `config.js` die Platzhalter-URL durch die echte Worker-Adresse mit `.workers.dev` ersetzen.
3. Den Gemini-Schlüssel ausschließlich als Worker Secret mit dem Namen `GEMINI_API_KEY` hinterlegen.
4. Optional das Modell über `GEMINI_MODEL` überschreiben. Standard: `gemini-2.5-flash`.
5. Worker und Website veröffentlichen bzw. neu laden.

Beispielbefehle für die erwachsene Person, die das Cloudflare-Projekt verwaltet:

```bash
npx wrangler secret put GEMINI_API_KEY
npx wrangler deploy
```

Der Schlüssel wird beim Secret-Befehl interaktiv eingegeben. Er darf nicht in Chatnachrichten, GitHub-Dateien oder Frontend-Code eingefügt werden.

## Funktionen

- Moderne responsive Chatoberfläche
- Gastzugang ohne Registrierung
- Kein Supabase erforderlich
- Kein gespeicherter Chatverlauf
- Gemini API über einen sicheren Worker-Proxy
- API-Schlüssel bleibt serverseitig