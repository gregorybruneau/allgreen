---
title: Sicherheit und Datenschutz auf einen Blick
description: Was Allgreen auf Ihrem Computer behält, was ihn verlässt und wann. Kein Konto, keine Nachverfolgung.
sidebar:
  order: 1
---

Allgreen arbeitet auf Ihrem Computer. Es gibt kein Allgreen-Konto, keinen Allgreen-Server und keine Cloud. Ihre Pläne, Ihre Geheimwerte und Ihre Berichte bleiben bei Ihnen.

## Was auf Ihrem Computer bleibt

- **Ihre Pläne und Projekteinstellungen:** Dateien im Ordner `allgreen/` Ihres Projekts.
- **Ihre Geheimwerte:** mit der Desktop-App im Schlüsselbund Ihres Computers, mit der Kommandozeile in einer privaten Datei Ihres Projekts. Siehe [Geheimwerte](/allgreen/de/security/secrets/).
- **Ihre Durchläufe:** Berichte, Bildschirmfotos, Videos und Traces. Mit der Desktop-App liegen sie im Datenordner der App, mit der Kommandozeile in `.allgreen/runs/` in Ihrem Projektordner.
- **Die App selbst:** Ihr Fenster spricht nur mit ihrem eigenen lokalen Server, auf Ihrem Computer. Siehe [Der lokale Server](/allgreen/de/security/local-server/).

## Was Ihren Computer verlässt, und wann

Nur vier Dinge gehen ins Internet, und nur, wenn Sie sie nutzen:

1. **Die Website, die Sie testen.** Wenn ein Plan läuft oder Sie im Browser aufnehmen, besucht ein echter Browser Ihre Website, so wie Sie es tun würden. Er lädt auch alles, was Ihre Website von anderswo lädt (Schriften, Karten, Zahlungsformulare…).
2. **Browser-Downloads.** Wenn Sie die Browser installieren (die Seite **Browser** in der App oder `allgreen install-browsers`), lädt Playwright Chromium, Firefox, WebKit und das Werkzeug für die Videoaufnahme herunter. Mit der Kommandozeile lädt `npx allgreen` außerdem Allgreen von npm herunter.
3. **Die KI, wenn Sie eine verbinden.** Was die KI liest (Pläne, Ergebnisse, Bildschirmfotos), geht an ihren Anbieter. Ohne verbundene KI geht nichts dorthin. Siehe [Was die KI sieht](/allgreen/de/ai/what-the-ai-sees/).
4. **Die Suche nach einer neuen Version, in der Desktop-App.** Beim Öffnen fragt die App bei GitHub nach der neuesten Version von Allgreen und sagt Bescheid, wenn sie neuer ist als Ihre. Sie sendet nichts über Sie oder Ihre Projekte.

Ein Link, den Sie in Allgreen anklicken, etwa zu dieser Dokumentation, öffnet sich in Ihrem gewohnten Browser.

## Keine Nachverfolgung

:::note
Allgreen hat keine Telemetrie, keine Nutzungsstatistik und keine Absturzberichte. Außer der Suche nach einer neuen Version beim Öffnen der Desktop-App fragt es niemanden etwas. Die Symbole und die Oberfläche der App gehören zur App: Um eine Seite anzuzeigen, wird nichts aus dem Internet geladen.
:::

## Die Vertrauensgrenzen

- **Der lokale Server** antwortet nur den eigenen Seiten der App, auf diesem Computer. Siehe [Der lokale Server](/allgreen/de/security/local-server/).
- **Geheimwerte** erscheinen nie in Plänen, Berichten oder Meldungen. Siehe [Geheimwerte](/allgreen/de/security/secrets/).
- **Die KI** erreicht nur die Projekte, die Sie ihr gegeben haben, und liest nie den Wert eines Geheimwerts. Siehe [Was die KI sieht](/allgreen/de/ai/what-the-ai-sees/).

Ein Problem gefunden? Siehe [Ein Sicherheitsproblem melden](/allgreen/de/security/report-a-problem/).
