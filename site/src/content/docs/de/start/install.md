---
title: Allgreen installieren
description: Die Desktop-App herunterladen oder Allgreen über die Kommandozeile verwenden.
sidebar:
  order: 2
---

Sie können Allgreen auf zwei Arten verwenden:

- **Die Desktop-App**, für Windows und macOS. Sonst ist nichts zu installieren.
- **Die Kommandozeile**, auf jedem System mit Node. Sie öffnet denselben Editor in Ihrem Webbrowser.

Beide bieten denselben Editor, dieselben Pläne und dieselben Berichte.

## Die Desktop-App

1. Öffnen Sie die [Seite mit den Allgreen-Versionen](https://github.com/gregorybruneau/allgreen/releases).
2. Laden Sie unter der neuesten Version die Datei für Ihr System herunter:
   - **Windows**: das Installationsprogramm, dessen Name auf `-setup.exe` endet.
   - **macOS**: die Datei, deren Name auf `_macos-arm64.zip` endet, für Macs mit Apple-Chip (M1 und neuer). Öffnen Sie sie und ziehen Sie Allgreen in Ihren Ordner „Programme“.
3. Doppelklicken Sie unter Windows auf das Installationsprogramm. Es installiert Allgreen nur für Sie und fragt deshalb nicht nach einem Administratorpasswort.
4. Öffnen Sie Allgreen.

:::caution[Windows warnt Sie vielleicht zunächst]
Das Windows-Installationsprogramm ist noch nicht signiert, daher zeigt Windows möglicherweise „Der Computer wurde durch Windows geschützt“. Wählen Sie **Weitere Informationen**, dann **Trotzdem ausführen**.
:::

:::caution[macOS verweigert das Öffnen vielleicht zunächst]
Die macOS-App ist noch nicht von Apple beglaubigt, daher meldet macOS möglicherweise, dass es die App nicht prüfen kann. Um sie trotzdem zu öffnen, gehen Sie zu **Systemeinstellungen**, dann **Datenschutz & Sicherheit**, und wählen Sie **Dennoch öffnen** neben der Meldung zu Allgreen.
:::

:::note
Für Linux gibt es noch keine Desktop-App. Verwenden Sie unter Linux die Kommandozeile, wie unten beschrieben.
:::

### Browser, beim ersten Mal

Beim ersten Öffnen lädt die App die Browser herunter, in denen Ihre Pläne laufen: Chromium, Firefox und WebKit (etwa 500 MB). Das geschieht nur einmal. Lassen Sie die App geöffnet, bis der Download abgeschlossen ist.

Sie sehen sie jederzeit auf der Seite **Browser** im Menü der App. Schlägt ein Download fehl, sagt diese Seite, warum (keine Verbindung, eine volle Festplatte…), und bietet **Erneut versuchen** an.

### Eine neue Version

Beim Öffnen sagt die App Bescheid, wenn eine neuere Version von Allgreen erschienen ist, mit einem Link zum Herunterladen. Installieren Sie sie wie oben: Ihre Projekte, Pläne und Durchläufe bleiben erhalten.

## Die Kommandozeile

Sie brauchen [Node](https://nodejs.org/) 22.18 oder neuer.

### Zuerst die Demo ausprobieren

Führen Sie in einem Terminal aus:

```sh
npx allgreen demo
```

Damit öffnet sich der Editor mit einem Demo-Projekt und einem kleinen Demo-Shop, beide auf Ihrem Computer. Drücken Sie `Ctrl-C` im Terminal, um alles zu beenden; die Demo wird gelöscht.

### Auf Ihrer eigenen Website verwenden

1. Legen Sie einen Ordner für Ihre Tests an oder öffnen Sie den Ordner des Projekts Ihrer Website.
2. Führen Sie in einem Terminal, in diesem Ordner, aus:

   ```sh
   npx allgreen
   ```

3. Allgreen öffnet den Editor in Ihrem Webbrowser. Hat der Ordner noch kein Projekt, werden Sie gebeten, eines zu erstellen (siehe [Ihr erstes Projekt](/allgreen/de/start/first-project/)).

Lassen Sie das Terminal geöffnet, während Sie arbeiten. `Ctrl-C` beendet Allgreen.

:::caution[Die Seite hat die Verbindung verloren]
Die Adresse, die Allgreen öffnet, enthält einen privaten Schlüssel, damit nur Ihre Seite mit Allgreen sprechen kann. Wenn Sie Allgreen neu starten, öffnen Sie die neue Adresse, die es im Terminal ausgibt.
:::

### Browser

Laden Sie die Browser einmalig herunter mit:

```sh
npx allgreen install-browsers
```

Das installiert Chromium, Firefox, WebKit und das, was Allgreen braucht, um Videos aufzunehmen (von fehlgeschlagenen Versuchen und von jedem Plan eines gefilmten Durchlaufs).

Unter Linux brauchen die Browser außerdem einige Systembibliotheken. Startet ein Browser nicht, führen Sie `npx playwright install-deps` aus (es fragt vielleicht nach Ihrem Passwort).

## Weiter

[Ihr erstes Projekt erstellen](/allgreen/de/start/first-project/).
