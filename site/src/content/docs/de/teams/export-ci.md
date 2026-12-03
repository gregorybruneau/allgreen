---
title: Für die kontinuierliche Integration exportieren
description: Machen Sie aus Ihren Plänen ein gewöhnliches Playwright-Projekt, das ein Entwickler bei jeder Änderung der Website ausführen kann.
sidebar:
  order: 3
---

Um Ihre Pläne bei jeder Änderung der Website auf einem Server auszuführen (kontinuierliche Integration, CI), **exportieren** Sie sie als gewöhnliches Playwright-Projekt. Jeder Entwickler und jeder CI-Dienst kann es ausführen. Um stattdessen die Pläne selbst in der CI auszuführen, siehe [Für Entwickler](/allgreen/de/teams/for-developers/#wie-ein-team-damit-arbeitet).

## Ihre Pläne exportieren

Wählen Sie auf der Seite **Pläne** die Schaltfläche **Nach Playwright exportieren**. Klicken Sie im Browser auf **Herunterladen**: Das Zip mit dem Namen Ihres Projekts (`demo-shop-playwright.zip`) landet in den Downloads Ihres Browsers. Klicken Sie in der Desktop-App auf **Ordner wählen…**, dann auf **Exportieren**: Allgreen speichert das Zip dort, nie über eine andere Datei, und **Im Ordner anzeigen** öffnet es.

Über die Befehlszeile, im Projektordner:

```sh
npx allgreen export playwright-tests
```

Das schreibt jeden Plan in einen neuen Ordner namens `playwright-tests`. Der Ordner muss neu oder leer sein.

Um nur einige Pläne zu exportieren, nennen Sie sie (den Dateinamen des Plans, ohne `.json`):

```sh
npx allgreen export playwright-tests checkout add-to-cart
```

Der Anmeldeplan wird immer mit exportiert. Die Namen der Schritte in den Tests sind auf Englisch; fügen Sie `--lang de` (oder `fr`, `es`, `it`) für eine andere Sprache hinzu. Siehe die [Referenz der Befehlszeile](/allgreen/de/reference/cli/#allgreen-export).

## Was der Export enthält

| Datei oder Ordner | Was es ist |
| --- | --- |
| `playwright.config.ts` | Die Projekteinstellungen: Adresse der Website, Browser und Geräte, neue Versuche, Geduld, Anhalten nach Fehlschlägen, Passwort der Website. |
| `tests/` | Eine Testdatei pro Plan, jeder Schritt nach seinem Satz benannt. Zu schließende Banner und Seitenfehler aus **Banner und Unvorhergesehenes** sind enthalten. |
| `files/` | Die Dateien, die Ihre Pläne hochladen, falls vorhanden. |
| `references/` | Die Referenzbilder Ihrer Prüfungen „sieht gleich aus“, falls vorhanden. |
| `README.md` | Wie die Tests installiert und ausgeführt werden und welche Geheimwerte festzulegen sind. |
| `.gitignore` | Hält die Ergebnisse von Playwright aus Git heraus. |

Die **Werte** der Geheimwerte werden nie exportiert. Jeder Geheimwert wird zu einer Einstellung, die der Entwickler beim Ausführen der Tests angibt: Der Geheimwert `PASSWORD` wird zur Umgebungsvariable `ALLGREEN_PASSWORD`. Die exportierte `README.md` listet sie auf.

## Wie ein Entwickler es ausführt

Geben Sie den Ordner einem Entwickler. Er braucht Node, dann:

```sh
npm i -D @playwright/test@1.65.1
npx playwright install
npx playwright test
```

In der CI legt er die Variablen `ALLGREEN_…` als Geheimnisse des Dienstes fest und fügt diese Befehle zur Pipeline hinzu. Für einen JUnit- oder HTML-Bericht fügt er einen Playwright-Reporter hinzu: `npx playwright test --reporter=junit`.

:::note
Prüfungen „sieht gleich aus“ vergleichen mit Referenzbildern, die auf einer Art von System erstellt wurden. Auf einem System, für das es noch keine gibt (etwa einem Linux-CI-Server), erstellt der Entwickler sie einmal mit `npx playwright test --update-snapshots` und behält sie dann.
:::

:::caution
Playwright bewahrt einen Trace auf, wenn ein Test fehlschlägt, und dieser kann eingegebene Werte aufzeichnen, auch Geheimwerte. Behandeln Sie die CI-Ergebnisse wie die Geheimwerte selbst.
:::

## Nach dem Export

Der Export ist eine Einbahn-Kopie: Exportieren Sie nach jeder Änderung eines Plans erneut. Für die Playwright-Seite siehe [Für Entwickler](/allgreen/de/teams/for-developers/).
