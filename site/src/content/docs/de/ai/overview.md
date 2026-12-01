---
title: Was eine KI mit Allgreen tun kann
description: Verbinden Sie Claude oder eine andere KI-App mit Allgreen und bitten Sie sie in einfachen Worten, Pläne zu schreiben, auszuführen und die Ergebnisse zu erklären.
sidebar:
  order: 1
---

Sie können eine KI-App wie Claude Desktop oder Claude Code mit Allgreen verbinden. Dann bitten Sie sie in Ihren eigenen Worten, und sie erledigt die Arbeit in Allgreen für Sie: Sie schreibt die Pläne, führt sie aus, liest die Berichte und sagt Ihnen, was fehlgeschlagen ist und warum.

Die KI entscheidet nicht, was erfolgreich war. Ihre Pläne laufen in echten Browsern, genau wie wenn Sie selbst auf **Alle ausführen** klicken, und der Bericht sagt, was erfolgreich war.

## Was sie kann

Nach dem Verbinden kann die KI:

- **Ihre Projekte auflisten**, mit Ordner, Name und Adresse der Website;
- **ein Projekt erstellen** oder einen Ordner hinzufügen, der bereits eines enthält (nur in der Desktop-App);
- **die Pläne eines Projekts sehen** und die Namen seiner Geheimwerte (nie deren Werte);
- **einen Plan lesen**, jeden Schritt als Satz;
- **einen Plan schreiben** oder ändern und speichern;
- **Pläne ausführen**, alle oder einige, in jedem Browser und auf jedem Gerät des Projekts;
- **einen laufenden Durchlauf stoppen** (nur in der Desktop-App);
- **die Ergebnisse lesen**: jeden Plan in jedem Browser und auf jedem Gerät, erfolgreich oder fehlgeschlagen, den fehlgeschlagenen Schritt und warum;
- **die Bildschirmfotos ansehen**, die ein Durchlauf aufgenommen hat, auch das Bildschirmfoto vom Moment, in dem ein Schritt fehlschlug;
- **frühere Durchläufe auflisten**, die 20 neuesten;
- **Ihnen ein Projekt, einen Plan oder einen Bericht** im Allgreen-Fenster **zeigen** (nur in der Desktop-App).

Sie kann keinen Plan und kein Projekt löschen, die Projekteinstellungen nicht ändern, den Wert eines Geheimwerts weder lesen noch festlegen und keine Browser installieren. Braucht sie eines davon, bittet sie Sie darum.

Die vollständige Liste, Werkzeug für Werkzeug, finden Sie unter [Die Werkzeuge der KI](/allgreen/de/ai/tools/).

## Was Sie fragen können

Geben Sie in Ihrer KI-App Bitten wie diese ein, so wie Sie einen Kollegen fragen würden:

- „Liste meine Allgreen-Projekte auf.“
- „Schreib einen Plan, der prüft, dass das Kontaktformular eine Nachricht sendet.“
- „Füge dem Plan für die Kasse einen Schritt hinzu, der prüft, dass die Summe 42,00 € anzeigt.“
- „Führe alle Pläne meines Shop-Projekts aus und sag mir, was fehlgeschlagen ist.“
- „Warum ist der letzte Durchlauf fehlgeschlagen? Zeig mir das Bildschirmfoto.“
- „Erstelle in meinem Ordner Dokumente ein Projekt für https://example.com, mit einem Plan, der prüft, dass die Startseite eine Überschrift hat.“
- „Der Anmeldeplan schlägt nur in Firefox fehl. Lies ihn und schlag eine Lösung vor.“
- „Öffne den Bericht dieses Durchlaufs in Allgreen.“

:::tip
Beginnen Sie mit „Liste meine Allgreen-Projekte auf“. Antwortet die KI mit Ihren Projekten, funktioniert die Verbindung.
:::

## Wie es funktioniert

Allgreen gibt der KI über MCP eine Reihe von **Werkzeugen**. MCP ist ein Standard, mit dem KI-Apps andere Programme verwenden. Jedes Werkzeug tut eine Sache, etwa „einen Plan lesen“ oder „Pläne ausführen“. Die KI wählt, welches Werkzeug sie wann verwendet; Allgreen erledigt die Arbeit.

- **Allgreen behält die Kontrolle.** Jeder Plan, den die KI schreibt, wird geprüft wie einer, den Sie selbst schreiben, und er läuft auf Ihrem Computer. Die KI erreicht nur die Projekte, die Sie ihr gegeben haben: in der Desktop-App die Projekte in der Liste der App, mit der Befehlszeile die Ordner, die Sie angegeben haben.
- **Sie überschreibt nie Ihre Änderungen.** Wenn die KI einen Plan ändert, lehnt Allgreen die Änderung ab, falls sich der Plan geändert hat, seit die KI ihn gelesen hat. Die KI liest ihn dann erneut.
- **In der Desktop-App sehen Sie, was sie tut.** Das Fenster lädt neu, wenn die KI einen Plan speichert oder ein Durchlauf endet. Zeigt Ihnen die KI eine Seite, kommt das Fenster nach vorn. Es holt Sie nicht von einer Seite mit nicht gespeicherten Änderungen oder einem laufenden Durchlauf weg: Es sagt es der KI, und die sagt Ihnen, wo Sie nachsehen können.
- **Lassen Sie die App geöffnet.** Mit der Desktop-App arbeitet die KI über die geöffnete App. Ist die App geschlossen, erhält die KI die Meldung „The Allgreen app is not open“ und bittet Sie, sie zu öffnen.

## Ihre KI-App verbinden

Wählen Sie Ihre App:

- [Claude Desktop](/allgreen/de/ai/claude-desktop/)
- [Claude Code](/allgreen/de/ai/claude-code/)
- [Eine andere KI-App](/allgreen/de/ai/other-apps/)

Lesen Sie vor dem Start [Was die KI sieht](/allgreen/de/ai/what-the-ai-sees/): Was Sie die KI lesen lassen, wird an ihren Anbieter gesendet.
