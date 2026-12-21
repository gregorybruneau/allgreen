---
title: Die Werkzeuge der KI
description: Jedes Werkzeug, das Allgreen einer KI-App gibt, was es tut und was es braucht.
sidebar:
  order: 5
---

Eine mit Allgreen verbundene KI arbeitet mit **Werkzeugen**: Jedes tut eine einzige Sache. Diese Seite listet sie alle auf, damit Sie genau wissen, was die KI kann und was nicht.

Die Desktop-App gibt 13 Werkzeuge; die Befehlszeile (`allgreen mcp`) gibt 9 davon.

:::note
Kein Werkzeug löscht einen Plan oder ein Projekt, ändert die Projekteinstellungen, liest oder setzt den Wert eines Geheimwerts oder installiert Browser. Dafür bittet die KI Sie.
:::

| Werkzeug | Desktop-App | Befehlszeile |
| --- | --- | --- |
| [`list_projects`](#list_projects) | Ja | Ja |
| [`create_project`](#create_project) | Ja | Nein |
| [`add_project`](#add_project) | Ja | Nein |
| [`list_plans`](#list_plans) | Ja | Ja |
| [`read_plan`](#read_plan) | Ja | Ja |
| [`save_plan`](#save_plan) | Ja | Ja |
| [`run_plans`](#run_plans) | Ja | Ja |
| [`stop_run`](#stop_run) | Ja | Nein |
| [`get_run`](#get_run) | Ja | Ja |
| [`list_runs`](#list_runs) | Ja | Ja |
| [`get_image`](#get_image) | Ja | Ja |
| [`export_report`](#export_report) | Ja | Ja |
| [`show_in_app`](#show_in_app) | Ja | Nein |

## Das Projekt wählen

Jedes Werkzeug, das mit einem Projekt arbeitet, nimmt ein optionales **project**: den Ordner des Projekts, wie `list_projects` ihn liefert. Die KI kann es weglassen, wenn es nur ein Projekt gibt. Ein Ordner, der keines der erlaubten Projekte ist, wird abgelehnt, und die Ablehnung wiederholt den Pfad des Ordners nicht.

## Projekte

### `list_projects`

Listet die Projekte auf, die die KI verwenden darf: den Ordner jedes Projekts (ab `~`, Ihrem Benutzerordner, wenn er darin liegt), seinen Namen und die Adresse seiner Website. In der Desktop-App sagt es auch, welches Projekt das Fenster gerade zeigt.

- **Braucht:** nichts. In der Befehlszeile kann es ein **project** nehmen, um nur dieses aufzulisten.

### `create_project`

*Nur in der Desktop-App.* Erstellt ein Allgreen-Projekt in einem Ordner, mit einem ersten Beispielplan, und fügt es der Liste der App hinzu. Der Ordner wird angelegt, wenn es ihn nicht gibt; das Werkzeug wird abgelehnt, wenn der Ordner bereits ein Projekt enthält. Das Fenster bleibt, wo es ist. Ein Ordner außerhalb Ihres Benutzerordners oder in einem versteckten Ordner (dessen Name mit einem Punkt beginnt, etwa `.ssh`) wird mit `outsideHome` abgelehnt: Die KI soll Sie dann bitten, diesen Ordner in der App zu öffnen.

- **Braucht:** den Ordner des **Projekts** (einen vollständigen Pfad oder einen, der mit `~` beginnt; nur in Ihrem Benutzerordner, außerhalb versteckter Ordner), den **Namen** des Projekts und die **Adresse der Website**, die getestet wird (zum Beispiel `https://example.com`).
- **Optional:** die **Sprache** des Beispielplans.

### `add_project`

*Nur in der Desktop-App.* Fügt der Liste der App einen Ordner hinzu, der bereits ein Allgreen-Projekt enthält. Wie bei `create_project` wird ein Ordner außerhalb Ihres Benutzerordners oder in einem versteckten Ordner mit `outsideHome` abgelehnt.

- **Braucht:** den Ordner des **Projekts** (einen vollständigen Pfad oder einen, der mit `~` beginnt; nur in Ihrem Benutzerordner, außerhalb versteckter Ordner).

## Pläne

### `list_plans`

Beschreibt ein Projekt: die Adresse seiner Website, seine Browser, Geräte und seinen Anmeldeplan; seine Pläne (Dateiname, Name, Anzahl der Schritte und, falls eine Plandatei ungültig ist, warum); und seine Geheimwerte: jeden Namen und ob ein Wert festgelegt ist. Die Werte der Geheimwerte werden nie gezeigt.

- **Braucht:** nur das Projekt.

### `read_plan`

Liest einen Plan: seine Schritte, einen Versionsstempel und jeden Schritt als englischen Satz.

- **Braucht:** den **Slug** des Plans (seinen Dateinamen, aus `list_plans`).

### `save_plan`

Erstellt einen Plan oder ersetzt einen durch eine neue Version davon.

- **Um einen Plan zu erstellen:** Die KI gibt einen neuen **Slug** und den **Plan** an. Das wird abgelehnt, wenn ein Plan diesen Slug bereits hat.
- **Um einen Plan zu ändern:** Die KI gibt zusätzlich die **Version** an, die sie gelesen hat. Das wird abgelehnt, wenn sich der Plan seitdem geändert hat, zum Beispiel weil Sie ihn inzwischen bearbeitet haben. Die KI liest den Plan dann erneut und macht ihre Änderung noch einmal, sodass Ihre Änderungen nie verloren gehen.

Der Plan wird geprüft wie einer, den Sie im Editor schreiben. Ein Geheimwert steht in einem Schritt als `{{NAME}}`, nie im Klartext. In der Desktop-App lädt das Fenster, das das Projekt zeigt, neu.

## Durchläufe

### `run_plans`

Startet einen Durchlauf im Hintergrund und antwortet sofort mit der ID des Durchlaufs. Die KI verfolgt ihn dann mit `get_run`.

- **Optional:** die auszuführenden **Pläne**, nach Slug. Ohne diese Angabe laufen alle Pläne. Der Anmeldeplan des Projekts läuft immer mit.
- **Optional:** **everyStep**, um nach jedem Schritt einen Screenshot zu machen, für einen Bericht zum Versenden. Langsamer.
- **Optional:** **film**, mit **pointer** wahr oder falsch, um jeden Plan zu filmen, gespielt wie von einer Person (sanftes Scrollen, eine Maus, die sich bewegt, Tippen Buchstabe für Buchstabe, eine Pause nach jedem Schritt), auch bestandene. Langsamer. Nicht mit **everyStep**.
- **Optional:** **har**, um das Netzwerk jedes Plans in einer `.har`-Datei zu behalten, auch erfolgreicher Pläne (ein fehlgeschlagener behält es immer), zum Vergleichen. Geht mit **film** und **everyStep**.

Jeder Plan läuft in jedem Browser und auf jedem Gerät des Projekts. Ein Durchlauf pro Projekt auf einmal: Solange einer läuft, wird ein neuer abgelehnt. Ein Durchlauf startet nicht, wenn ein Geheimwert keinen Wert hat, ein Browser fehlt oder eine hochzuladende Datei fehlt; die KI erfährt dann, worum sie Sie bitten soll, etwa den Geheimwert auf der Seite **Geheimwerte** festzulegen.

### `stop_run`

*Nur in der Desktop-App.* Stoppt einen laufenden Durchlauf. Er endet als unterbrochen.

- **Braucht:** die **ID des Durchlaufs**.

### `get_run`

Gibt den Zustand eines Durchlaufs an: läuft noch (mit den Sekunden seit dem Start), konnte nicht starten (und warum), unterbrochen oder fertig. Wenn er fertig ist: die Zusammenfassung und für jeden Plan in jedem Browser und auf jedem Gerät sein Ergebnis, seine Bildschirmfotos und, falls er fehlgeschlagen ist, den fehlgeschlagenen Schritt und warum. Auch die Speicherorte des Bildschirmfotos, des Videos und des Trace zum Fehlschlag werden angegeben. Ein fehlgeschlagenes Ergebnis nennt auch den Ort seiner Netzwerkdatei (jedes Ergebnis, mit **har**): Die KI liest sie nie, sie ist für Sie, für ein Ticket.

- **Braucht:** die **ID des Durchlaufs**.

### `list_runs`

Listet die 20 neuesten Durchläufe auf, die neuesten zuerst: ihre ID, Startzeit, ihren Zustand und ihre Zusammenfassung.

- **Braucht:** nur das Projekt.

### `get_image`

Gibt der KI ein Bildschirmfoto eines beendeten Durchlaufs, als Bild, das sie ansehen kann: ein Bildschirmfoto, das ein Schritt „Bildschirmfoto aufnehmen“ gemacht hat oder das nach jedem Schritt aufgenommen wurde, oder das Bildschirmfoto eines Fehlschlags.

- **Braucht:** die **ID des Durchlaufs** und den **Pfad** des Bildschirmfotos, wie `get_run` ihn geliefert hat.

Nur die Bildschirmfotos, die der Bericht nennt, können gelesen werden. Videos und Traces werden der KI nicht gegeben: Sie sagt Ihnen, wo sie liegen, damit Sie sie öffnen.

### `export_report`

Schreibt den Bericht eines beendeten Durchlaufs als Webseite oder als PDF und gibt seinen Pfad zurück. Der Bericht wird in den eigenen Ordner des Durchlaufs geschrieben, sein Inhalt wird der KI nicht gegeben: Sie öffnen die Datei.

- **Braucht:** die **ID des Durchlaufs** und das **Format**: `html` oder `pdf`. Für ein PDF muss Chromium installiert sein.
- **Optional:** **failuresOnly**, um nur die fehlgeschlagenen Pläne Schritt für Schritt zu zeigen. Die anderen bleiben in der Übersicht, mit ihrem Ergebnis.

Geheimnisse erscheinen nie im Bericht. Siehe [Einen Bericht teilen](/allgreen/de/run/share-a-report/).

## Das Fenster der App

### `show_in_app`

*Nur in der Desktop-App.* Zeigt Ihnen ein Projekt im Allgreen-Fenster und holt das Fenster nach vorn: die Pläne des Projekts, einen Plan oder den Bericht eines Durchlaufs.

- **Optional:** der **Slug** eines Plans oder eine **ID eines Durchlaufs** (nicht beides). Ohne beides zeigt es die Pläne des Projekts.

Es antwortet, sobald das Fenster reagiert hat. Sind Sie auf einer Seite mit nicht gespeicherten Änderungen oder einem laufenden Durchlauf, bleibt das Fenster, wo es ist, und die KI soll Ihnen stattdessen sagen, wo Sie die Seite finden.
