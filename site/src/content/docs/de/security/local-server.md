---
title: Der lokale Server
description: Wie der lokale Server der App nur ihren eigenen Seiten antwortet, wie die Verbindungsdatei für die KI funktioniert und was das Fenster der Desktop-App darf.
sidebar:
  order: 3
---

Die Oberfläche von Allgreen ist eine Webseite, die ein kleiner Server auf Ihrem Computer bereitstellt. Die Desktop-App startet ihn und zeigt ihn in ihrem Fenster; `allgreen ui` startet ihn und öffnet ihn in Ihrem Browser. Diese Seite erklärt, wie dieser Server andere Programme und andere Webseiten fernhält.

## Nur auf diesem Computer

Der Server hört nur auf `127.0.0.1`, die Adresse Ihres eigenen Computers: Andere Computer in Ihrem Netzwerk erreichen ihn nicht. Er verwendet den Port 4747 oder einen anderen freien Port, wenn dieser belegt ist.

## Ein Sitzungsschlüssel

Bei jedem Start erzeugt der Server einen neuen **Sitzungsschlüssel**: 32 zufällige Bytes. Die Seite, die die App öffnet, trägt ihn in ihrer Adresse (`?token=…`), und jede Anfrage nach Ihren Daten muss ihn vorlegen. Eine Anfrage ohne den richtigen Schlüssel wird abgelehnt.

- Anfragen nach Daten (`/api/…`) senden den Schlüssel in einem Header.
- Bildschirmfotos, Videos und Traces lädt die Seite direkt, und dabei kann sie keinen Header senden: Nur für sie, und nur zum Lesen, darf der Schlüssel in der Adresse stehen.
- Die Oberfläche selbst (ihre Seite, Skripte und Stile) braucht keinen Schlüssel: Sie enthält keine Ihrer Daten.

## Andere Webseiten bleiben draußen

Eine Webseite, die Sie in Ihrem Browser besuchen, könnte versuchen, Anfragen an `127.0.0.1` zu senden. Der Server lehnt sie ab:

- **Prüfung des Hosts.** Eine Anfrage muss an `127.0.0.1:<port>` oder `localhost:<port>` gerichtet sein. Das verhindert **DNS-Rebinding**, einen Trick, bei dem eine Website ihren eigenen Namen auf Ihren Computer zeigen lässt, um lokale Server zu erreichen.
- **Prüfung der Herkunft.** Wenn eine Anfrage angibt, welche Seite sie gesendet hat, muss das die eigene Seite des Servers sein. Eine Anfrage von jeder anderen Website wird abgelehnt, mit oder ohne Schlüssel.

Antworten mit Daten werden nie zwischengespeichert, und eine fehlgeschlagene Anfrage wird ohne ihre Meldung protokolliert, da diese einen Geheimwert enthalten könnte.

## Dateien eines Durchlaufs

Der Server gibt nur die Dateien heraus, die der Bericht eines Durchlaufs nennt: seine Bildschirmfotos, Videos und Traces. Die anderen Dateien eines Durchlaufs, etwa die gespeicherte Anmeldesitzung, werden nicht bereitgestellt.

## Die Verbindungsdatei für die KI

In der Desktop-App erreicht eine KI-App die App über ein kleines Programm, das sie startet: `allgreen mcp --app` (der Befehl, den die Seite **KI verbinden** angibt). Dieses Programm findet die geöffnete App über eine **Verbindungsdatei**, `mcp.json`, im Datenordner der App.

- Die Datei enthält die Adresse des Servers, einen eigenen Schlüssel der KI und die Prozessnummer der App. Sie wird beim Start der App geschrieben und beim Beenden entfernt.
- Unter macOS und Linux kann nur Ihr Benutzerkonto sie lesen. Unter Windows schützen sie die Berechtigungen Ihres Benutzerordners.

:::note[Die Datei öffnet nur den Weg der KI]
Der Schlüssel in der Datei gehört der KI, nicht dem Fenster: Er öffnet nur den Weg der KI (`/api/app/mcp`), der Rest der App lehnt ihn ab. Der Sitzungsschlüssel des Fensters verlässt die App nie. Ein Programm, das die Datei lesen kann und unter Ihrem Konto läuft, kann also nur tun, was die KI mit ihren [Werkzeugen](/allgreen/de/ai/tools/) kann, und die geben nie einen Geheimwert heraus.
:::

- Ist die App geschlossen oder ihr Prozess beendet, erhält die KI die Meldung „The Allgreen app is not open“ (die Allgreen-App ist nicht geöffnet).

Mit der Kommandozeile (`allgreen mcp` ohne `--app`) gibt es weder Server noch Verbindungsdatei: Die KI-App startet Allgreen und spricht direkt mit ihm, auf Ihrem Computer.

## Was das Fenster der Desktop-App darf

Das Fenster der Desktop-App zeigt nur zwei Arten von Seiten: die Seiten des eigenen Servers, auf `127.0.0.1` am Port des Servers, und eine lokale Seite, die während des Serverstarts erscheint. Jeder andere Link öffnet sich in Ihrem gewohnten Browser, und dort öffnen sich nur Weblinks (`http` und `https`).

Die Seiten der App dürfen die Desktop-App nur um drei Dinge bitten:

- **einen Ordner auswählen**, mit der Ordnerauswahl Ihres Systems;
- **einen Weblink öffnen**, in Ihrem gewohnten Browser;
- **das Fenster in den Vordergrund holen**, wenn eine KI Ihnen eine Seite zeigt.

Sonst nichts: Die Seiten des Fensters können selbst keine Programme starten und keine Dateien lesen. Der Server läuft unter Ihrem Benutzerkonto, in einem eigenen Prozess, und stoppt, wenn Sie die App beenden.

## Der Datenordner

Die Desktop-App speichert ihre Daten unter macOS in `~/Library/Application Support/Allgreen` und unter Windows in `%LOCALAPPDATA%\Allgreen\data`: ihre Projektliste, die Durchläufe, die installierten Browser, die Verbindungsdatei und ein Protokoll des Servers (`logs/allgreen.log`, bei jedem Start neu geschrieben). Ihre Geheimwerte sind nicht darin: Sie liegen im Schlüsselbund.
