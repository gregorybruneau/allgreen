---
title: Banner und Unvorhergesehenes
description: Cookie-Banner und Pop-up-Fenster schließen, sobald sie erscheinen, und einen Plan fehlschlagen lassen, wenn die Seite einen Fehler hat.
sidebar:
  order: 3
---

Manches kann auf jeder Seite und jederzeit passieren: ein Cookie-Banner, ein Fenster „Abonnieren Sie unseren Newsletter“, eine Chat-Blase. Dafür in jedem Plan einen Schritt zu schreiben, wäre mühsam, und sie erscheinen nicht immer. Die Karte **Banner und Unvorhergesehenes** der **Projekteinstellungen** erledigt das einmal, für jeden Plan.

## Ein Banner schließen, sobald es erscheint

1. Öffnen Sie die **Projekteinstellungen** und gehen Sie zu **Banner und Unvorhergesehenes**.
2. Klicken Sie auf **Etwas hinzufügen, das geschlossen wird, sobald es erscheint**.
3. Beschreiben Sie unter **Wenn dies erscheint (ein Cookie-Banner, ein Newsletter-Fenster…)** etwas, das nur zu sehen ist, wenn das Banner da ist, zum Beispiel die Überschrift „Wir verwenden Cookies“ oder das Banner selbst.
4. Beschreiben Sie unter **Hierauf klicken, um es zu schließen** die Schaltfläche, die es schließt, zum Beispiel die Schaltfläche „Alle akzeptieren“.
5. Klicken Sie auf **Speichern**.

Beides beschreiben Sie genauso wie das Element eines Schritts (siehe [die Anleitung zu Elementen](/allgreen/de/write/elements/)).

Ab jetzt gilt in jedem Plan, in jedem Browser und auf jedem Gerät: Steht dieses Banner im Weg, bevor ein Schritt auf der Seite handelt, klickt Allgreen zuerst auf die Schließen-Schaltfläche und macht dann mit dem Schritt weiter. Erscheint das Banner nie, passiert nichts, und der Plan schlägt nicht fehl. Das funktioniert auch in einem Tab, den ein Klick geöffnet hat.

Jedes erscheint als Karte, **Banner 1**, **Banner 2**… Sie können bis zu 10 davon hinzufügen. Um eines zu entfernen, klicken Sie auf die Löschen-Schaltfläche auf seiner Karte.

:::tip
Wählen Sie eine Schließen-Schaltfläche, die im Banner immer da ist, etwa „Alle akzeptieren“ oder „Schließen“. Ist sie nicht eindeutig, können die Klicks fehlschlagen: Grenzen Sie sie mit einem Bereich oder einer Position ein, wie bei jedem Schritt.
:::

:::note
Fügen Sie in Ihren Plänen nicht zusätzlich einen Schritt hinzu, der auf dasselbe Banner klickt: Sobald Allgreen es geschlossen hat, würde dieser Schritt es nicht mehr finden.
:::

![Die Karte Banner und Unvorhergesehenes: ein Cookie-Banner zum Schließen, beschrieben durch seinen Text und seine Schaltfläche Consent](../../../../assets/screens/de/settings-surprises.png)

## Fehlschlagen, wenn die Seite einen Fehler hat

Eine Seite kann Fehler in ihrem eigenen Code haben: eine Schaltfläche, die nichts tut, ein Teil der Seite, der nie lädt. Besucher sehen den Fehler selbst nicht, nur dass etwas nicht stimmt.

Schalten Sie den Schalter **Fehlschlagen, wenn die Seite einen Fehler hat** unter den Bannern ein, um sie zu erkennen. Hat die Seite dann einen Fehler, während ein Schritt läuft, **schlägt dieser Schritt fehl**, mit der Meldung:

> Die Seite hatte einen Fehler: „…die eigene Meldung des Fehlers…“.

Das gilt in jedem Tab des Plans. Standardmäßig ist es ausgeschaltet, weil viele Websites harmlose Fehler haben. Schalten Sie es ein, wenn Ihre Website keine haben sollte.

:::tip
Schlägt ein Plan fehl, nachdem Sie dies eingeschaltet haben, zeigen Sie die Fehlermeldung einem Entwickler: Oft ist es ein echtes Problem, das niemand bemerkt hat.
:::

:::note[Unter der Haube]
**Ein Banner schließen, sobald es erscheint** ist [`page.addLocatorHandler`](https://playwright.dev/docs/api/class-page#page-add-locator-handler): Playwright führt den Klick zum Schließen aus, sobald das Banner einen Schritt blockiert. **Fehlschlagen, wenn die Seite einen Fehler hat** hört auf das Ereignis [`weberror`](https://playwright.dev/docs/api/class-browsercontext#browser-context-event-web-error) des Browserkontexts.
:::
