---
title: Einen Bericht teilen
description: Speichern Sie den Bericht eines Durchlaufs als PDF oder Webseite, um ihn an einen Kunden oder eine Kollegin zu schicken.
sidebar:
  order: 4
---

Ein beendeter Durchlauf kann zu einem Dokument werden, das Sie per E-Mail verschicken: ein PDF zum Drucken oder Lesen oder eine Webseite, die sich in jedem Browser öffnet. Das geht auch bei einem fehlgeschlagenen Durchlauf.

## Den Bericht holen

1. Öffnen Sie den Durchlauf auf der Seite **Durchläufe**.
2. Klicken Sie auf **Bericht exportieren**.
3. Wählen Sie das **Format**: **PDF** (zum Drucken oder Versenden per E-Mail) oder **Webseite** (eine einzige Datei, die sich in jedem Browser öffnet).
4. Klicken Sie in der Desktop-App auf **Ordner wählen…**, um den Speicherort auszuwählen, dann auf **Exportieren**. Klicken Sie im Browser auf **Herunterladen**: Die Datei landet in den Downloads Ihres Browsers.

Setzen Sie ein Häkchen bei **Nur fehlgeschlagene Pläne im Detail** für einen kürzeren Bericht: Jeder Plan bleibt mit seinem Ergebnis in der Übersicht, und nur die fehlgeschlagenen Pläne werden Schritt für Schritt gezeigt.

In der Desktop-App öffnet **Im Ordner anzeigen** danach den Ordner mit Ihrer Datei.

:::note
Ein PDF braucht Chromium. Ist es noch nicht installiert, installieren Sie es auf der Seite **Browser**. Bis dahin exportieren Sie als Webseite.
:::

## Bei jedem Schritt einen Screenshot machen

Für einen Bericht zum Versenden führen Sie die Pläne mit einem Screenshot bei jedem Schritt aus. Öffnen Sie auf der Seite **Pläne** das Menü neben **Alle ausführen** und wählen Sie **Für einen Bericht zum Versenden: ein Screenshot bei jedem Schritt**. Für einen einzelnen Plan nutzen Sie **Anders ausführen…** im Plan-Editor. Es ist etwas langsamer, weil nach jedem Schritt ein Screenshot gemacht wird.

Auf der Befehlszeile fügen Sie `--every-step` zu `allgreen run` hinzu. Eine KI kann dasselbe verlangen.

## Was im Bericht steht

- Der Titel **Testbericht** mit dem Namen des Projekts, dem Datum des Durchlaufs und seiner Dauer.
- Die Adresse der getesteten Website.
- Zuerst das Urteil: Ist alles durchgelaufen?
- Die Browser und Geräte, die Summen und ein Inhaltsverzeichnis.
- Jeder Plan auf einer eigenen Seite, mit jedem Schritt und seinem Ergebnis in jedem Browser und auf jedem Gerät (höchstens 4 pro Tabelle, dann eine weitere Tabelle).
- Bei einem Fehler, was schiefging, in klaren Worten, mit dem Screenshot.
- Die Screenshots, die bei jedem Schritt gemacht wurden, klein und nebeneinander.

Geheimwerte werden nie darin geschrieben. Ein Bildschirmfoto zeigt aber, was die Seite zeigte: Ein Geheimwert, der in ein gewöhnliches Feld (kein Passwortfeld) getippt wurde, ist darauf lesbar. Für eine Übergabe an einen Kunden siehe [Abnahmetest für einen Kunden](/allgreen/de/teams/client-acceptance/).

:::note
Ein Durchlauf, der mit einer älteren Version von Allgreen gemacht wurde, lässt sich auch exportieren, aber ohne die Einzelheiten jedes Schritts. Der Bericht sagt das.
:::

## Auf der Befehlszeile und per KI

- `allgreen report` schreibt den Bericht des letzten beendeten Durchlaufs in den aktuellen Ordner. Mit `--pdf` entsteht ein PDF, mit `--failures-only` werden nur die fehlgeschlagenen Pläne im Detail gezeigt. Siehe die [Referenz der Befehlszeile](/allgreen/de/reference/cli/#allgreen-report).
- Eine mit Allgreen verbundene KI kann `export_report` benutzen. Siehe [die Werkzeuge der KI](/allgreen/de/ai/tools/#export_report).
