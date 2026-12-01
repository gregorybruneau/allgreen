---
title: Tabs, Dialoge und Downloads
description: Folgen Sie einem Link, der einen neuen Tab öffnet, beantworten Sie Fenster wie „Sind Sie sicher?“, prüfen Sie eine heruntergeladene Datei und greifen Sie in eingebettete Rahmen.
sidebar:
  order: 7
---

Manche Klicks tun mehr, als die Seite zu wechseln: Sie öffnen einen neuen Tab, laden eine Datei herunter oder zeigen einen Browser-Dialog. Diese Seite zeigt, wie Sie Allgreen sagen, was zu erwarten ist.

## Was der Klick bewirkt

Jeder Schritt **Klicken** hat eine Einstellung namens **Was der Klick bewirkt**:

- **Nichts weiter**: der übliche Fall.
- **Öffnet einen neuen Tab (die nächsten Schritte finden dort statt)**: für einen Link, der sich in einem neuen Tab oder Fenster öffnet.
- **Lädt eine Datei herunter**: für eine Schaltfläche oder einen Link, die etwas herunterladen.

### Ein Klick, der einen neuen Tab öffnet

Wählen Sie **Öffnet einen neuen Tab (die nächsten Schritte finden dort statt)**. Allgreen wartet auf den neuen Tab, und **alle folgenden Schritte finden darin statt**. Der Schritt lautet zum Beispiel: Auf den Link „AGB“ klicken, was einen neuen Tab öffnet.

Öffnet sich kein Tab, schlägt der Schritt fehl mit „Der Klick hat keinen neuen Tab geöffnet.“

:::tip
**Im Browser aufnehmen** stellt das für Sie ein, wenn Ihr Klick einen Tab öffnet. Nur dem ersten Tab und einem Tab, den ein Klick geöffnet hat, wird gefolgt: Was Sie in einem anderen Tab tun, wird nicht aufgenommen.
:::

### Zum ersten Tab zurückkehren

Wenn Sie im neuen Tab fertig sind, fügen Sie den Schritt **Zum ersten Tab zurückkehren** hinzu. Die nächsten Schritte finden wieder in dem Tab statt, in dem der Plan begonnen hat. Der neue Tab bleibt geöffnet.

### Ein Klick, der eine Datei herunterlädt

Wählen Sie **Lädt eine Datei herunter**. Sie können auch **Dateiname enthält (optional)** ausfüllen, zum Beispiel mit `Rechnung` oder `.pdf`, um den Namen der Datei zu prüfen. Der Schritt lautet zum Beispiel: Auf die Schaltfläche „Herunterladen“ klicken und eine Datei herunterladen, deren Name „.pdf“ enthält.

- Wird nichts heruntergeladen, schlägt der Schritt fehl mit „Der Klick hat keine Datei heruntergeladen.“
- Passt der Name nicht, schlägt er mit einer Meldung fehl, die den echten Namen nennt.

Die heruntergeladene Datei wird **im Bericht aufbewahrt**: Öffnen Sie den Durchlauf und sehen Sie unter **Bildschirmfotos und heruntergeladene Dateien** nach; bei jeder Datei steht, in welchem Browser und auf welchem Gerät sie heruntergeladen wurde.

## Browser-Dialoge

Ein Browser-Dialog ist das kleine Fenster, das eine Website mit `alert`, `confirm` oder `prompt` öffnet: „Sind Sie sicher?“, „Geben Sie Ihren Namen ein“, „Gespeichert!“. Er gehört nicht zur Seite, daher können Sie ihn nicht wie eine Schaltfläche anklicken.

### Den nächsten Dialog beantworten

Fügen Sie den Schritt **Den nächsten Dialog beantworten** **vor** dem Klick hinzu, der den Dialog anzeigt. Wählen Sie die **Antwort**:

- **Bestätigen (OK)** und, wenn der Dialog eine Frage stellt, den **Einzugebender Text (optional)**.
- **Ablehnen (Abbrechen)**.

Der Schritt lautet zum Beispiel: Beim nächsten Dialog „Paris“ eingeben und bestätigen.

:::note
Ein Dialog, den Sie nicht beantwortet haben, wird abgelehnt, als hätte jemand auf Abbrechen geklickt. Wenn der Plan also auf OK klicken muss, setzen Sie **Den nächsten Dialog beantworten** vor den Klick.
:::

### Die Meldung des Dialogs prüfen

Um zu prüfen, was der Dialog gesagt hat, fügen Sie danach eine Prüfung hinzu: **Die Seite prüfen**, dann **ihr letzter Dialog** in **Was geprüft wird**. Füllen Sie **Seine Meldung enthält** mit einem Teil der Meldung aus. Der Schritt lautet: Prüfen, dass die Meldung des letzten Dialogs „Sind Sie sicher“ enthält.

Wurde kein Dialog angezeigt oder war seine Meldung anders, schlägt der Schritt fehl und sagt, was der Dialog gesagt hat.

## Eingebettete Rahmen

Manche Teile einer Seite kommen von einer anderen Website und sitzen in einem Rahmen innerhalb der Seite: ein Zahlungsformular, eine Karte, ein Video, ein Chatfenster. Um dort auf ein Element zu wirken, öffnen Sie die Einstellung **Wo ist es?** des Elements und wählen **In einem eingebetteten Rahmen, nach seinem Titel** oder **In einem eingebetteten Rahmen, nach seiner Position**.

Die [Anleitung zu Elementen](/allgreen/de/guides/elements/#wo-ist-es-eingebettete-rahmen) erklärt, wie Elemente erkannt werden, auch in Rahmen.
