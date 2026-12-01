---
title: Überraschungen
description: Schließen Sie Cookie-Banner und Pop-up-Fenster, sobald sie erscheinen, und lassen Sie einen Plan fehlschlagen, wenn die Seite einen Fehler hat.
sidebar:
  order: 8
---

Manches kann auf jeder Seite und in jedem Moment passieren: ein Cookie-Banner, ein Fenster „Abonnieren Sie unseren Newsletter“, eine Chat-Blase. Dafür in jedem Plan einen Schritt zu schreiben, wäre mühsam, und sie erscheinen nicht immer. Der Abschnitt **Überraschungen** in den **Projekteinstellungen** erledigt sie einmal, für alle Pläne.

## Ein Banner schließen, sobald es erscheint

1. Öffnen Sie die **Projekteinstellungen** und gehen Sie zu **Überraschungen**.
2. Klicken Sie auf **Etwas hinzufügen, das geschlossen wird, sobald es erscheint**.
3. Beschreiben Sie in **Wenn dies erscheint (ein Cookie-Banner, ein Newsletter-Fenster…)** etwas, das nur zu sehen ist, wenn das Banner da ist, zum Beispiel die Überschrift „Wir verwenden Cookies“ oder das Banner selbst.
4. Beschreiben Sie in **Hierauf klicken, um es zu schließen** die Schaltfläche, die es schließt, zum Beispiel die Schaltfläche „Alle akzeptieren“.
5. Klicken Sie auf **Speichern**.

Beides beschreiben Sie wie das Element eines Schritts (siehe [die Anleitung zu Elementen](/allgreen/de/guides/elements/)).

Von nun an gilt in jedem Plan, in jedem Browser und auf jedem Gerät: Wenn das Banner im Weg ist, bevor ein Schritt auf die Seite wirkt, klickt Allgreen zuerst auf die Schaltfläche zum Schließen und fährt dann mit dem Schritt fort. Erscheint das Banner nie, passiert nichts, und der Plan schlägt nicht fehl. Das funktioniert auch in einem Tab, den ein Klick geöffnet hat.

Sie können bis zu 10 davon hinzufügen. Um eines zu entfernen, klicken Sie auf die Entfernen-Schaltfläche daneben.

:::tip
Wählen Sie eine Schaltfläche zum Schließen, die im Banner immer vorhanden ist, etwa „Alle akzeptieren“ oder „Schließen“. Ist sie nicht eindeutig, können die Klicks fehlschlagen: Grenzen Sie sie mit einem Bereich oder einer Position ein, wie bei jedem Schritt.
:::

:::note
Fügen Sie in Ihren Plänen nicht zusätzlich einen Schritt hinzu, der auf dasselbe Banner klickt: Sobald Allgreen es geschlossen hat, würde dieser Schritt es nicht mehr finden.
:::

## Fehlschlagen, wenn die Seite einen Fehler hat

Eine Seite kann Fehler in ihrem eigenen Code (JavaScript) haben: eine Schaltfläche, die nichts tut, ein Teil der Seite, der nie lädt. Besucher sehen den Fehler selbst nicht, nur dass etwas nicht stimmt.

Schalten Sie **Fehlschlagen, wenn die Seite einen Fehler hat** ein, um sie zu erkennen. Hat die Seite dann einen Fehler, während ein Schritt läuft, **schlägt dieser Schritt fehl**, mit der Meldung:

> Die Seite hatte einen Fehler: „…die Meldung des Fehlers selbst…“.

Das gilt in jedem Tab des Plans. Standardmäßig ist es ausgeschaltet, weil viele Websites harmlose Fehler haben. Schalten Sie es ein, wenn Ihre Website keine haben sollte.

:::tip
Schlägt ein Plan fehl, nachdem Sie dies eingeschaltet haben, zeigen Sie die Fehlermeldung einem Entwickler: Oft ist es ein echtes Problem, das bisher niemandem aufgefallen ist.
:::
