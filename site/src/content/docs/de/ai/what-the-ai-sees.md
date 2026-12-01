---
title: Was die KI sieht
description: Genau das, was Allgreen einer KI-App gibt, was es nie gibt und wohin es geht.
sidebar:
  order: 6
---

Allgreen gibt der KI nur, was ihre [Werkzeuge](/allgreen/de/ai/tools/) zurückgeben. Diese Seite listet es auf, damit Sie entscheiden können, was Sie verbinden.

## Was die KI erhält

- **Ihre Projekte:** den Ordner jedes Projekts, seinen Namen und die Adresse seiner Website. Der Ordner beginnt bei Ihrem Benutzerordner, geschrieben `~` (zum Beispiel `~/Documents/AllGreen/Shop`, oder `~\Documents\AllGreen\Shop` unter Windows), damit Ihr Benutzername nicht beim Anbieter der KI ankommt. Ein Ordner außerhalb Ihres Benutzerordners wird vollständig angezeigt.
- **Die Einstellungen eines Projekts:** die Adresse seiner Website, seine Browser, Geräte und seinen Anmeldeplan.
- **Ihre Pläne, vollständig:** jeden Schritt, mit dem, was er eingibt, den Elementen, auf die er wirkt, und den Adressen, die er aufruft, und jeden Schritt als englischen Satz.
- **Die Namen Ihrer Geheimwerte** und ob jeder einen Wert hat.
- **Die Ergebnisse der Durchläufe:** jeden Plan in jedem Browser und auf jedem Gerät, erfolgreich oder fehlgeschlagen, den fehlgeschlagenen Schritt und den Grund in einfachen Worten. Bei einem unerwarteten Fehler die ersten Zeilen der Fehlerdetails, wobei Ihr Projektordner und Ihr persönlicher Ordner aus den Pfaden entfernt sind.
- **Bildschirmfotos**, wenn die KI danach fragt: die von einem Schritt „Bildschirmfoto aufnehmen“ und das Bildschirmfoto vom Moment, in dem ein Schritt fehlschlug. Sie zeigen die Seite, wie sie war, mit allem, was Ihre Website angezeigt hat.
- **Wo Videos und Traces liegen**, als Pfade innerhalb der Durchläufe des Projekts. Nicht die Dateien selbst.

Wenn die KI einen Plan liest, sind die Sätze der Schritte englisch. Auch die Gründe für Fehlschläge sind englisch; der Name des fehlgeschlagenen Schritts folgt der Sprache, in der der Durchlauf gestartet wurde (in der Desktop-App der Sprache der App).

## Was die KI nie erhält

- **Den Wert eines Geheimwerts.** Kein Werkzeug liest oder setzt einen. Ein Plan enthält nur den Namen des Geheimwerts, geschrieben als `{{NAME}}`. Gründe für Fehlschläge und Fehlermeldungen werden von Werten der Geheimwerte bereinigt, bevor die KI sie erhält. Braucht ein Durchlauf einen Geheimwert ohne Wert, soll die KI Sie bitten, ihn auf der Seite **Geheimwerte** festzulegen.
- **Videos und Traces.** Die KI kann Ihnen nur sagen, wo sie liegen.
- **Gespeicherte Anmeldesitzungen.** Der Ordner des Durchlaufs enthält auch die angemeldete Sitzung des Anmeldeplans; die KI kann nur die Bildschirmfotos lesen, die der Bericht nennt.
- **Andere Ordner.** Die KI erreicht nur die Projekte, die Sie erlaubt haben: in der Desktop-App die Projektliste der App, oder die Ordner, die Sie in der Befehlszeile angegeben haben.

:::caution[Wovor Geheimwerte nicht schützen]
- **Ein Wert, der im Klartext in einem Plan steht**, ist Teil des Plans, und die KI liest ihn. Verwenden Sie für alles Private einen Geheimwert. Siehe [Geheimwerte und Anmeldung](/allgreen/de/write/sign-in-and-secrets/).
- **Ein Bildschirmfoto zeigt, was die Seite zeigt.** Ein Passwortfeld zeigt Punkte, aber ein Geheimwert, der in ein normales Feld eingegeben wurde, ist auf einem Bildschirmfoto lesbar, ebenso alles andere, was die Seite anzeigt, etwa der Name eines Kunden.
:::

## In der Desktop-App kann die KI Ordner hinzufügen

Mit der Desktop-App kann die KI ein Projekt erstellen (`create_project`) oder einen Ordner hinzufügen, der bereits ein Projekt enthält (`add_project`), aber nur in Ihrem Benutzerordner und außerhalb versteckter Ordner (deren Name mit einem Punkt beginnt, etwa `.ssh` oder `.config`). Für jeden anderen Ordner soll die KI Sie bitten, ihn in der App zu öffnen; Ordner, die Sie selbst in der App öffnen, sind nicht eingeschränkt. Der Ordner erscheint dann in der Liste der App, und die KI kann ihn wie die anderen verwenden. Prüfen Sie die Projektliste der App, wenn Sie nicht darum gebeten haben.

## Wohin es geht

Allgreen selbst sendet nichts ins Internet: Es spricht nur mit der KI-App auf Ihrem Computer.

**Was die KI liest, geht an ihren Anbieter.** Ihre KI-App sendet, was die Werkzeuge zurückgeben (Pläne, Ergebnisse, Bildschirmfotos und Ordnerpfade), an den KI-Dienst, den sie verwendet, zu dessen Bedingungen, wie bei allem anderen, was Sie ihr zeigen. Darf ein Projekt Ihren Computer nicht verlassen, verbinden Sie keine KI damit: In der Befehlszeile lassen Sie es aus den `--project`-Ordnern weg; in der Desktop-App erreicht die KI jedes Projekt in der Liste der App.

Siehe auch [Sicherheit und Datenschutz](/allgreen/de/security/overview/).
