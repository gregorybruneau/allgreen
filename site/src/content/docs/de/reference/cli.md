---
title: Befehlszeile
description: Jeder allgreen-Befehl und jede Option.
sidebar:
  order: 3
---

Allgreen funktioniert auch in einem Terminal, mit Node 22.18 oder neuer. Führen Sie die Befehle in Ihrem Projektordner aus, dem Ordner, der `allgreen/` enthält (oder enthalten wird). Jeder Befehl beginnt mit `npx allgreen`; unten ist das zu `allgreen` verkürzt.

`allgreen --help` listet die Befehle auf, `allgreen <command> --help` die Optionen eines Befehls, und `allgreen --version` gibt die Version aus.

## `allgreen ui`

```sh
allgreen ui [--port <n>] [--no-open]
```

Startet den Editor und öffnet ihn in Ihrem Browser. Das ist der Standardbefehl: `allgreen` allein tut dasselbe. Hat der Ordner noch kein Projekt, bietet der Editor an, eines zu erstellen.

| Option | Was sie bewirkt |
| --- | --- |
| `--port <n>` | Der zu verwendende Port. Ohne diese Option verwendet Allgreen 4747 oder einen anderen freien Port, wenn dieser belegt ist. |
| `--no-open` | Öffnet den Browser nicht. Öffnen Sie die ausgegebene Adresse selbst. |

Die ausgegebene Adresse enthält einen Schlüssel: Der Editor antwortet nur dieser Seite, auf diesem Computer. `Ctrl-C` beendet ihn.

## `allgreen demo`

```sh
allgreen demo [--no-open]
```

Der Test in einer Minute. Er kopiert ein Demo-Projekt in einen temporären Ordner, startet einen kleinen Demo-Shop auf Ihrem Computer und öffnet den Editor darauf. Beide Adressen werden ausgegeben. `Ctrl-C` beendet alles und löscht die Kopie.

| Option | Was sie bewirkt |
| --- | --- |
| `--no-open` | Öffnet den Browser nicht. |

## `allgreen init`

```sh
allgreen init [--name <name>] [--url <url>]
```

Erstellt `allgreen/` im aktuellen Ordner, mit den Projekteinstellungen, einem Beispielplan, der prüft, dass die Startseite eine Überschrift zeigt, und einer leeren Geheimwerte-Datei. Hat der Ordner bereits ein Projekt, lehnt der Befehl ab.

| Option | Was sie bewirkt | Standard |
| --- | --- | --- |
| `--name <name>` | Der Name des Projekts. | Der Name des Ordners |
| `--url <url>` | Die Adresse der Website. | `http://localhost:3000` |

## `allgreen run`

```sh
allgreen run [plans...] [--every-step | --film [--no-pointer]] [--har] [--lang <language>]
```

Führt alle Pläne aus, oder nur die genannten, in jedem Browser und auf jedem Gerät des Projekts, und gibt dann eine Zusammenfassung aus. Nennen Sie Pläne mit ihrem Dateinamen ohne `.json`, zum Beispiel `allgreen run checkout add-to-cart`. Der Anmeldeplan läuft immer mit, und zwar zuerst.

Während des Durchlaufs wird jeder Schritt und jedes Ergebnis sofort ausgegeben, auf der Fehlerausgabe: Die Zusammenfassung bleibt allein auf der Standardausgabe.

| Option | Was sie bewirkt | Standard |
| --- | --- | --- |
| `--lang <language>` | Die Sprache der Schrittsätze und Fehlermeldungen: `en`, `fr`, `de`, `es` oder `it`. | `en` |
| `--every-step` | Macht nach jedem Schritt einen Screenshot, der im Durchlauf und in seinem Bericht bleibt. Langsamer. | Aus |
| `--film` | Filmt jeden Plan auf jedem Browser und Gerät, gespielt wie von einer Person (sanftes Scrollen, eine Maus, die sich bewegt, Tippen Buchstabe für Buchstabe, eine Pause nach jedem Schritt). Die Videos sind im Durchlauf und in seinem Bericht in der App. Langsamer. Nicht mit `--every-step`. | Aus |
| `--no-pointer` | Mit `--film`: kein Mauszeiger in den Videos. | Mauszeiger gezeigt |
| `--har` | Behält das Netzwerk jedes Plans in einer `.har`-Datei, auch erfolgreicher Pläne: Ein fehlgeschlagener Plan behält es immer. Sie kann Eingetipptes enthalten, auch Passwörter. Geht mit `--every-step` und `--film`. | Nur fehlgeschlagene Pläne |

Exit-Codes:

| Exit-Code | Bedeutung |
| --- | --- |
| `0` | Jeder Plan war erfolgreich. |
| `1` | Ein Plan ist fehlgeschlagen oder konnte nicht laufen (zum Beispiel nach einer fehlgeschlagenen Anmeldung). |
| `2` | Ein Problem mit dem Projekt, einem Geheimwert oder den Browsern: Nichts konnte laufen. |

Jeder Durchlauf wird in `.allgreen/runs/` in Ihrem Projektordner aufbewahrt, mit seinen Bildschirmfotos und Videos. Löschen Sie alte Durchlauf-Ordner, um Platz freizugeben.

## `allgreen report`

```sh
allgreen report [run-id] [--pdf] [--out <dir>] [--failures-only] [--lang <language>]
```

Schreibt den Bericht eines Durchlaufs als Webseite oder mit `--pdf` als PDF und gibt den Pfad der Datei aus. Ohne ID nimmt er den letzten beendeten Durchlauf. Siehe [Einen Bericht teilen](/allgreen/de/run/share-a-report/).

| Option | Was sie bewirkt | Standard |
| --- | --- | --- |
| `--pdf` | Schreibt ein PDF statt einer Webseite. Dafür braucht es Chromium: siehe `allgreen install-browsers`. | Eine Webseite |
| `--out <dir>` | Der Ordner, in den der Bericht geschrieben wird. | Der aktuelle Ordner |
| `--failures-only` | Zeigt nur die fehlgeschlagenen Pläne Schritt für Schritt. Die anderen bleiben in der Übersicht, mit ihrem Ergebnis. | Alle Pläne |
| `--lang <language>` | Die Sprache des Berichts: `en`, `fr`, `de`, `es` oder `it`. | `en` |

Für einen Bericht mit einem Screenshot bei jedem Schritt führen Sie die Pläne zuerst mit `--every-step` aus.

## `allgreen export`

```sh
allgreen export <outDir> [plans...] [--lang <language>]
```

Schreibt die Pläne als normales Playwright-Projekt in den Ordner `<outDir>`, der neu oder leer sein muss. Ohne Plannamen wird jeder Plan exportiert; der Anmeldeplan immer. Siehe [Für die kontinuierliche Integration exportieren](/allgreen/de/teams/export-ci/).

| Option | Was sie bewirkt | Standard |
| --- | --- | --- |
| `--lang <language>` | Die Sprache der Schrittnamen in den Tests: `en`, `fr`, `de`, `es` oder `it`. | `en` |

## `allgreen install-browsers`

```sh
allgreen install-browsers
```

Lädt Chromium, Firefox und WebKit für Allgreen herunter, dazu das Programm ffmpeg, das die Videos aufnimmt (von fehlgeschlagenen Versuchen und von jedem Plan eines gefilmten Durchlaufs). Führen Sie den Befehl einmal vor Ihrem ersten Durchlauf aus.

Unter Linux installiert er nicht die Systembibliotheken, die die Browser brauchen. Führen Sie dafür `npx playwright install-deps` aus (der Befehl fragt vielleicht nach Ihrem Administratorpasswort).

Die Desktop-App erledigt das für Sie, auf ihrer Seite **Browser**.

## `allgreen mcp`

```sh
allgreen mcp [--project <dir>]...
allgreen mcp --app --data-dir <dir>
```

Lässt eine KI-App Allgreen über MCP verwenden. Sie führen ihn nicht selbst aus: Ihre KI-App startet ihn. Siehe [KI verbinden](/allgreen/de/ai/overview/).

| Option | Was sie bewirkt |
| --- | --- |
| `--project <dir>` | Ein Projektordner, den die KI verwenden darf. Wiederholen Sie die Option für mehrere. Ohne sie ist das einzige Projekt der aktuelle Ordner. |
| `--app` | Arbeitet stattdessen mit den Projekten der geöffneten Desktop-App. Braucht `--data-dir` und kein `--project`. |
| `--data-dir <dir>` | Der Datenordner der Desktop-App. Die Seite **KI verbinden** der App gibt den vollständigen Befehl an, mit ausgefülltem Ordner. |

## Versteckter Befehl

`allgreen app` ist der Weg, auf dem die Desktop-App Allgreen in sich selbst startet. Er ist nicht zum Ausführen von Hand gedacht.
