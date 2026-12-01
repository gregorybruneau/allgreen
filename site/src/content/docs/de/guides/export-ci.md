---
title: Für die kontinuierliche Integration exportieren
description: Machen Sie aus Ihren Plänen ein Standard-Playwright-Projekt, das ein Entwickler bei jeder Änderung der Website ausführen kann.
sidebar:
  order: 10
---

Ihr Team möchte vielleicht, dass Ihre Pläne bei jeder Änderung der Website von selbst laufen, auf einem Server, als Teil der „kontinuierlichen Integration“ (CI). Allgreen läuft dort nicht selbst. Stattdessen **exportiert** es Ihre Pläne als Standard-Playwright-Projekt, das jeder Entwickler und jeder CI-Dienst ausführen kann.

## Ihre Pläne exportieren

Der Export erfolgt über die Kommandozeile. Führen Sie in Ihrem Projektordner (dem, der `allgreen/` enthält) aus:

```sh
npx allgreen export playwright-tests
```

Das schreibt jeden Plan in einen neuen Ordner namens `playwright-tests`. Der Ordner muss neu oder leer sein.

Um nur einige Pläne zu exportieren, nennen Sie sie (den Dateinamen des Plans, ohne `.json`):

```sh
npx allgreen export playwright-tests checkout add-to-cart
```

Der Anmeldeplan wird immer mit exportiert. Die Namen der Schritte in den Tests sind auf Englisch; fügen Sie `--lang de` (oder `fr`, `es`, `it`) für eine andere Sprache hinzu. Siehe die [Referenz der Kommandozeile](/allgreen/de/reference/cli/#allgreen-export).

## Was der Export enthält

| Datei oder Ordner | Was es ist |
| --- | --- |
| `playwright.config.ts` | Die Projekteinstellungen: Adresse der Website, Browser und Geräte, neue Versuche, Geduld, Anhalten nach Fehlschlägen, Passwort der Website. |
| `tests/` | Eine Testdatei pro Plan, jeder Schritt mit seinem Satz benannt. Zu schließende Banner und Seitenfehler aus **Überraschungen** sind enthalten. |
| `files/` | Die Dateien, die Ihre Pläne hochladen, falls vorhanden. |
| `references/` | Die Referenzbilder Ihrer Prüfungen „sieht gleich aus“, falls vorhanden. |
| `README.md` | Wie die Tests installiert und ausgeführt werden und welche Geheimwerte festzulegen sind. |
| `.gitignore` | Hält die Ergebnisse von Playwright aus Git heraus. |

Die **Werte** von Geheimwerten werden nie exportiert. Jeder Geheimwert wird zu einer Einstellung, die der Entwickler beim Ausführen der Tests angibt: Der Geheimwert `PASSWORD` wird zur Umgebungsvariable `ALLGREEN_PASSWORD`. Die exportierte `README.md` listet sie auf.

## Wie ein Entwickler es ausführt

Geben Sie den Ordner einem Entwickler. Er braucht Node und dann:

```sh
npm i -D @playwright/test@1.65.1
npx playwright install
npx playwright test
```

In der CI legt er die Variablen `ALLGREEN_…` als Geheimnisse des Dienstes an und fügt diese Befehle zur Pipeline hinzu.

:::note
Prüfungen „sieht gleich aus“ vergleichen mit Referenzbildern, die auf einer bestimmten Art von System entstanden sind. Auf einem System, das noch keine hat (etwa einem Linux-CI-Server), erstellt der Entwickler sie einmal mit `npx playwright test --update-snapshots` und behält sie dann.
:::

:::caution
Playwright behält einen Trace, wenn ein Test fehlschlägt, und dieser kann eingegebene Werte enthalten, auch Geheimwerte. Behandeln Sie die CI-Ergebnisse wie die Geheimwerte selbst.
:::

## Warum JUnit- und HTML-Berichte dem Export überlassen werden

Der eigene Bericht von Allgreen ist für Menschen geschrieben: einfache Worte, eine Zeile pro Plan, Bildschirmfotos. CI-Werkzeuge wollen andere Formate, etwa JUnit-Dateien oder den HTML-Bericht von Playwright. Playwright erstellt diese bereits sehr gut, und das exportierte Projekt ist reines Playwright: Der Entwickler wählt das Format, das er braucht, zum Beispiel `npx playwright test --reporter=junit`. Allgreen hält seinen eigenen Bericht einfach, statt diese nachzubauen.

## Nach dem Export

Der Export ist eine Kopie. Wenn Sie einen Plan in Allgreen ändern, exportieren Sie erneut in einen neuen Ordner und ersetzen Sie die alten Tests. Änderungen, die ein Entwickler an den exportierten Dateien vornimmt, kommen nicht nach Allgreen zurück.
