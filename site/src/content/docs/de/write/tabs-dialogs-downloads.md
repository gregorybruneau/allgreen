---
title: Tabs, Dialoge und Downloads
description: Einem Link folgen, der einen neuen Tab öffnet, Fenster wie „Sind Sie sicher?“ beantworten, eine heruntergeladene Datei prüfen und in eingebettete Rahmen gelangen.
sidebar:
  order: 6
---

Manche Klicks tun mehr, als die Seite zu ändern: Sie öffnen einen neuen Tab, laden eine Datei herunter oder zeigen einen Dialog des Browsers. Diese Seite zeigt, wie Sie Allgreen sagen, was zu erwarten ist.

## Was der Klick bewirkt

Jeder Schritt **Klicken** hat eine Einstellung namens **Was der Klick bewirkt**:

- **Nichts weiter**: der übliche Fall.
- **Öffnet einen neuen Tab (die nächsten Schritte finden dort statt)**: für einen Link, der sich in einem neuen Tab oder Fenster öffnet.
- **Lädt eine Datei herunter**: für eine Schaltfläche oder einen Link, der etwas herunterlädt.

### Ein Klick, der einen neuen Tab öffnet

Wählen Sie **Öffnet einen neuen Tab (die nächsten Schritte finden dort statt)**. Allgreen wartet auf den neuen Tab, und **alle folgenden Schritte finden darin statt**. Der Schritt lautet zum Beispiel: Auf den Link „AGB“ klicken, was einen neuen Tab öffnet.

Öffnet sich kein Tab, schlägt der Schritt mit „Der Klick hat keinen neuen Tab geöffnet.“ fehl.

:::tip
**Im Browser aufnehmen** stellt das für Sie ein, wenn Ihr Klick einen Tab öffnet. Nur dem ersten Tab und einem Tab, den ein Klick geöffnet hat, wird gefolgt: Was Sie in einem anderen Tab tun, wird nicht aufgenommen.
:::

### Zum ersten Tab zurückkehren

Wenn Sie im neuen Tab fertig sind, fügen Sie den Schritt **Zum ersten Tab zurückkehren** hinzu. Die nächsten Schritte finden wieder in dem Tab statt, in dem der Plan begonnen hat. Der neue Tab bleibt offen.

### Ein Klick, der eine Datei herunterlädt

Wählen Sie **Lädt eine Datei herunter**. Sie können auch **Dateiname enthält (optional)** ausfüllen, zum Beispiel `Rechnung` oder `.pdf`, um den Namen der Datei zu prüfen. Der Schritt lautet zum Beispiel: Auf die Schaltfläche „Herunterladen“ klicken und eine Datei herunterladen, deren Name „.pdf“ enthält.

- Wird nichts heruntergeladen, schlägt der Schritt mit „Der Klick hat keine Datei heruntergeladen.“ fehl.
- Passt der Name nicht, schlägt er mit einer Meldung fehl, die den tatsächlichen Namen nennt.

Die heruntergeladene Datei wird **im Bericht aufbewahrt**: Öffnen Sie den Durchlauf und sehen Sie unter **Bildschirmfotos und heruntergeladene Dateien** nach, wo bei jeder Datei steht, in welchem Browser und auf welchem Gerät sie heruntergeladen wurde.

## Dialoge des Browsers

Ein Dialog des Browsers ist das kleine Fenster, das eine Website mit `alert`, `confirm` oder `prompt` öffnet: „Sind Sie sicher?“, „Geben Sie Ihren Namen ein“, „Gespeichert!“. Er gehört nicht zur Seite, Sie können ihn also nicht wie eine Schaltfläche anklicken.

### Den nächsten Dialog beantworten

Fügen Sie den Schritt **Den nächsten Dialog beantworten** **vor** dem Klick hinzu, der den Dialog anzeigt. Wählen Sie unter **Antwort**:

- **Bestätigen (OK)**, und wenn der Dialog eine Frage stellt, den **Einzugebender Text (optional)**.
- **Ablehnen (Abbrechen)**.

Der Schritt lautet zum Beispiel: Beim nächsten Dialog „Paris“ eingeben und bestätigen.

:::note
Ein Dialog, den Sie nicht beantwortet haben, wird abgelehnt, als hätte jemand auf Abbrechen geklickt. Muss der Plan also auf OK klicken, setzen Sie **Den nächsten Dialog beantworten** vor den Klick.
:::

### Die Meldung des Dialogs prüfen

Um zu prüfen, was der Dialog gesagt hat, fügen Sie danach eine Prüfung hinzu: **Die Seite prüfen**, dann unter **Was geprüft wird** **ihr letzter Dialog**. Füllen Sie **Seine Meldung enthält** mit einem Teil der Meldung aus. Der Schritt lautet: Prüfen, dass die Meldung des letzten Dialogs „Sind Sie sicher“ enthält.

Wurde kein Dialog angezeigt oder war seine Meldung eine andere, schlägt der Schritt fehl und sagt, was der Dialog gesagt hat.

## Eingebettete Rahmen

Manche Teile einer Seite stammen von einer anderen Website und sitzen in einem Rahmen innerhalb der Seite: ein Zahlungsformular, eine Karte, ein Video, ein Chatfenster. Um dort auf ein Element einzuwirken, öffnen Sie die Einstellung **Wo ist es?** des Elements und wählen Sie **In einem eingebetteten Rahmen, nach seinem Titel** oder **In einem eingebetteten Rahmen, nach seiner Position**.

Die [Anleitung zu Elementen](/allgreen/de/write/elements/#wo-ist-es-eingebettete-rahmen) erklärt, wie Elemente erkannt werden, Rahmen eingeschlossen.

:::note[Unter der Haube]
Ein Klick, der einen neuen Tab öffnet, wartet auf [`context.waitForEvent('page')`](https://playwright.dev/docs/api/class-browsercontext#browser-context-wait-for-event) (siehe [Pages](https://playwright.dev/docs/pages)); ein Klick, der etwas herunterlädt, wartet auf [`page.waitForEvent('download')`](https://playwright.dev/docs/api/class-page#page-wait-for-event) (siehe [Downloads](https://playwright.dev/docs/downloads)). Dialoge werden über das [`dialog`-Ereignis](https://playwright.dev/docs/api/class-browsercontext#browser-context-event-dialog) des Kontexts beantwortet (siehe [Dialogs](https://playwright.dev/docs/dialogs)). Eingebettete Rahmen verwenden [`contentFrame`](https://playwright.dev/docs/api/class-locator#locator-content-frame) (siehe [Frames](https://playwright.dev/docs/frames)).
:::
