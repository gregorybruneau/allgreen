---
title: Einen Fehlschlag verstehen
description: Ein fehlgeschlagenes Ergebnis lesen, die Ursache finden und den Plan reparieren oder den Fehler melden.
sidebar:
  order: 2
---

Ein fehlgeschlagener Plan ist in der Hälfte der Fälle eine gute Nachricht: Er hat einen Fehler gefunden. In der anderen Hälfte hat sich die Website geändert, und der Plan muss nachziehen. Der Bericht gibt Ihnen alles, um das zu unterscheiden.

## Das fehlgeschlagene Ergebnis öffnen

Wählen Sie im Raster des Berichts ein Feld **Fehlgeschlagen**. Seine Details öffnen sich.

![Die Details eines fehlgeschlagenen Plans](../../../../assets/screens/de/report-fail.png)

Von oben nach unten sehen Sie:

- **Den fehlgeschlagenen Schritt**, als Satz: zum Beispiel Schritt 3: Prüfen, dass „Kostenloser Versand“ sichtbar ist.
- **Warum**, in einem Satz: zum Beispiel „Kostenloser Versand“ wird auf der Seite nicht angezeigt. Alle Sätze stehen unter [Fehlermeldungen](/allgreen/de/reference/failures/).
- **Die Seite, als der Schritt fehlschlug**: ein Bildschirmfoto der Seite in diesem Moment. Klicken Sie darauf, um es größer zu sehen. Beginnen Sie hier: Die meisten Fehlschläge sind auf dem Bild offensichtlich.
- **Video des fehlgeschlagenen Versuchs**: was der Browser bis zum Fehlschlag getan hat. Nützlich, wenn sich die Seite schnell geändert hat (eine Meldung, die erschien und wieder verschwand). **Video herunterladen** speichert eine Kopie.
- **Erste Zeilen des Fehlers**: die eigene Meldung von Playwright, für Entwickler.
- **Der Trace**: eine vollständige Aufzeichnung des Durchlaufs. **Trace öffnen** spielt ihn Schritt für Schritt ab, mit der Seite, den Klicks und dem Netzwerk in jedem Moment. **Trace herunterladen** speichert ihn, um ihn an Entwickler zu senden.
- **Die Netzwerkdatei**, wenn der Durchlauf das Netzwerk aufgezeichnet hat (siehe [Ausführungsoptionen](/allgreen/de/run/running/#auch-das-netzwerk-aufzeichnen)): **Netzwerkdatei herunterladen** im Teil **Netzwerkdateien** des Berichts, für ein Ticket an einen Entwickler.

Ein Feld mit **Erfolgreich, instabil** ist einmal fehlgeschlagen und war dann bei einem neuen Versuch erfolgreich: siehe [instabile Ergebnisse](/allgreen/de/run/running/#instabile-ergebnisse).

:::caution[Der Trace enthält, was eingegeben wurde]
Der Trace enthält alles, was während des Durchlaufs eingegeben wurde, auch Passwörter. Teilen Sie ihn nur mit Personen, denen Sie vertrauen. Auch Bildschirmfotos und Videos zeigen, was auf dem Bildschirm war: Ein Passwortfeld zeigt Punkte, aber ein Geheimwert, der in ein gewöhnliches Feld eingegeben wurde, ist lesbar.
:::

## Fehler der Website oder veralteter Plan?

Sehen Sie sich das Bildschirmfoto an und fragen Sie sich: Ist die Website falsch oder der Plan?

- **Die Website ist falsch** (eine fehlende Schaltfläche, ein falscher Preis, eine Fehlerseite): Sie haben einen Fehler gefunden. Senden Sie den Satz des Schritts und das Bildschirmfoto an die Person, die die Website repariert.
- **Der Plan ist veraltet** (eine umbenannte Schaltfläche, eine verschobene Seite): Reparieren Sie den Schritt. **Schritt 3 bearbeiten** (mit der Nummer des Schritts) öffnet ihn direkt im Editor.
- **Die Seite war noch nicht bereit** (das Bildschirmfoto zeigt eine Ladeanzeige): Erhöhen Sie die **Geduld** in den **Projekteinstellungen** oder fügen Sie davor einen Schritt **Warten, bis…** ein.

Führen Sie ihn dann erneut aus: **Diesen Plan erneut ausführen** in den Details oder **Fehlgeschlagene Pläne erneut ausführen** oben im Bericht, um jeden fehlgeschlagenen Plan noch einmal auszuführen.

## Die häufigsten Fehlschläge

| Was die Details sagen | Was das meist bedeutet | Was zu tun ist |
| --- | --- | --- |
| Kein Element passt: Prüfen Sie seinen Text oder seine Elementart auf der Seite. | Der Text hat sich geändert, er wird anders geschrieben, oder das Element ist von einer anderen Art (ein Link, keine Schaltfläche). | Vergleichen Sie den Schritt mit dem Bildschirmfoto. Versuchen Sie **Auf der Seite auswählen**, um es [durch Anklicken](/allgreen/de/write/recording/#auf-der-seite-auswählen) zu beschreiben. Es kann auch in einem [eingebetteten Rahmen](/allgreen/de/write/elements/#wo-ist-es-eingebettete-rahmen) liegen. |
| 3 Elemente passen: Geben Sie an, welches gemeint ist (seine Position oder den Bereich, in dem es liegt). | Mehrere Elemente passen, und Allgreen rät nicht. | Grenzen Sie es ein: siehe [Wenn mehrere Elemente passen](/allgreen/de/write/elements/#wenn-mehrere-elemente-passen). |
| „Bestellung bestätigt“ wird auf der Seite nicht angezeigt. | Eine Prüfung ist fehlgeschlagen: Die Seite ist nicht im erwarteten Zustand. | Zeigt das Bildschirmfoto die richtige Seite, weicht vielleicht der Text ab. Wenn nicht, ist es wahrscheinlich ein Fehler. |
| Das Aussehen hat sich geändert: 4,2 % des Bereichs sind anders. | Eine [Prüfung des Aussehens](/allgreen/de/write/looks/) hat einen Unterschied zu ihrer Referenz gefunden. | Vergleichen Sie die Bilder. **Neues Aussehen übernehmen**, wenn die Änderung gewollt ist. |
| Die Website ist unter https://… nicht erreichbar: Prüfen Sie, ob sie läuft und die Adresse stimmt. | Der Browser konnte die Website nicht öffnen. | Starten Sie die Website und prüfen Sie die **Adresse der Website** in den **Projekteinstellungen**. |
| Der Schritt hat zu lange gedauert und wurde abgebrochen. | Eine Seite wurde nie fertig geladen, oder dem Plan ging die Zeit aus. | Prüfen Sie die Geschwindigkeit der Website. Erhöhen Sie die **Geduld**. Vermeiden Sie lange Schritte **Kurz warten**. |
| Die Seite hatte einen Fehler: „…“. | **Fehlschlagen, wenn die Seite einen Fehler hat** ist eingeschaltet, und der Code der Seite hatte einen Fehler. | Zeigen Sie ihn Entwicklern (siehe [Banner und Unvorhergesehenes](/allgreen/de/run/surprises/)). |

[Fehlermeldungen](/allgreen/de/reference/failures/) listet jede Meldung auf, mit dem, was zu tun ist.

## Wenn ein Plan nur in einem Browser fehlschlägt

Ein Plan kann in Chromium erfolgreich sein und in WebKit fehlschlagen, oder auf dem Computer erfolgreich sein und auf einem Telefon fehlschlagen. Vergleichen Sie die Bildschirmfotos der beiden Felder:

- Auf einem Telefon ist ein Menü oft hinter einer Schaltfläche „☰“ versteckt, und eine Schaltfläche liegt vielleicht weiter unten auf der Seite.
- Ein Unterschied zwischen Browsern kann ein echter Fehler für die Menschen sein, die diesen Browser verwenden.

Um es geschehen zu sehen, wählen Sie **Ausführungsoptionen…**, dann **In einem Browserfenster zusehen** mit diesem Browser und Gerät, mit **Schritt für Schritt** (siehe [Pläne ausführen](/allgreen/de/run/running/#in-einem-browserfenster-zusehen)).

:::note[Unter der Haube]
Jeder fehlgeschlagene Versuch behält das [Bildschirmfoto](https://playwright.dev/docs/api/class-testoptions#test-options-screenshot), das [Video](https://playwright.dev/docs/api/class-testoptions#test-options-video) und den [Trace](https://playwright.dev/docs/api/class-testoptions#test-options-trace) von Playwright zum Fehlschlag (siehe [Screenshots](https://playwright.dev/docs/screenshots), [Videos](https://playwright.dev/docs/videos)). **Trace öffnen** öffnet den [Trace Viewer](https://playwright.dev/docs/trace-viewer) von Playwright. Der fehlgeschlagene Schritt wird über den [`test.step`](https://playwright.dev/docs/api/class-test#test-step) ermittelt, in dem er geschah, und „Erfolgreich, instabil“ ist der Status „flaky“ von Playwright nach [Retries](https://playwright.dev/docs/test-retries).
:::
