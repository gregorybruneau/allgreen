---
title: Fragen und Probleme
description: Antworten auf häufige Probleme, wo Allgreen Ihre Dateien aufbewahrt und wie Sie ein Problem melden.
sidebar:
  order: 1
---

## „Einige Browser sind nicht installiert“

Allgreen führt Ihre Pläne in eigenen Kopien von Chromium, Firefox und WebKit aus, die einmalig heruntergeladen werden (etwa 500 MB).

- **In der Desktop-App:** Öffnen Sie **Browser** in der Seitenleiste. Ist ein Download fehlgeschlagen, steht dort der Grund (kein Internet, eine volle Festplatte, ein blockierendes Virenschutzprogramm…); beheben Sie ihn und klicken Sie auf **Erneut versuchen**.
- **Mit der Kommandozeile:** Führen Sie `npx allgreen install-browsers` aus. Unter Linux führen Sie außerdem einmal `npx playwright install-deps` aus, für die Systembibliotheken, die die Browser brauchen.

## „Die Website ist nicht erreichbar“

Der Browser konnte Ihre Website nicht öffnen. Prüfen Sie, dass:

- die **Adresse der Website** in den **Projekteinstellungen** stimmt, mit `http://` oder `https://`;
- die Website läuft. Eine Website auf Ihrem eigenen Computer (`http://localhost:…`) muss vor dem Durchlauf gestartet sein;
- Sie sie selbst in einem Browser öffnen können, von diesem Computer aus (manche Testseiten brauchen ein VPN).

Wenn die Website in einem Browserfenster ein Passwort verlangt, bevor sie etwas anzeigt, siehe [eine Website, die zuerst ein Passwort verlangt](/allgreen/de/write/sign-in-and-secrets/#eine-website-die-zuerst-ein-passwort-verlangt).

## „Kein Element passt“

Allgreen hat das Element, das der Schritt beschreibt, nicht gefunden. Sehen Sie sich das Bildschirmfoto des Fehlschlags an:

- Ist das Element da? Wenn nicht, ist die Seite vielleicht noch nicht bereit, oder der Plan ist woanders gelandet. Prüfen Sie die Schritte davor.
- Ist der Text derselbe? Schreibweise, Groß- und Kleinbuchstaben und Leerzeichen zählen, wenn **Nur genau dieser Text** eingeschaltet ist.
- Ist es die richtige Art? Ein Link „Kaufen“ ist keine Schaltfläche „Kaufen“.

Am einfachsten hilft oft **Auf der Seite auswählen**: Klicken Sie im Fenster, das sich öffnet, auf das Element, und Allgreen füllt die Felder für Sie aus.

## „Mehrere Elemente passen“

Allgreen hat mehr als ein Element gefunden und rät nicht, welches Sie meinen. Geben Sie es an:

- **Welches**: 1 für das erste, 2 für das zweite;
- **Das letzte**;
- **Das den Text enthält**: unter mehreren Zeilen oder Karten diejenige mit diesem Text;
- **Nur in einem Bereich suchen**: zum Beispiel die Schaltfläche „In den Warenkorb“ in der Karte „Produkt B“.

## Ein Schritt ist zu langsam

Ein Schritt wartet auf sein Element bis zur Zeit der **Geduld** (standardmäßig 10 Sekunden für eine Aktion und 5 für eine Prüfung). Ist Ihre Website langsam, erhöhen Sie **Geduld (Sekunden)** in den **Projekteinstellungen** unter **Ausführung**.

Wartet ein Schritt auf etwas Bestimmtes (eine Ladeanzeige, die verschwindet, Ergebnisse, die laden), fügen Sie davor **Warten, bis…** ein. Vermeiden Sie **Kurz warten**: Eine feste Pause ist entweder zu kurz oder verschwendet.

## Ein Plan ist nur manchmal erfolgreich

Der Bericht zeigt **Erfolgreich, instabil**, wenn ein Plan fehlgeschlagen und dann bei einem neuen Versuch erfolgreich war. Siehe [instabile Ergebnisse](/allgreen/de/run/running/#instabile-ergebnisse). Um eine Korrektur zu testen, öffnen Sie den Plan, klicken Sie auf **Ausführungsoptionen…**, wählen Sie **Wiederholen** und führen Sie ihn 10-mal aus.

## Windows: Dateipfade und lange Ordner

- Wenn Allgreen nach einem **Ordnerpfad** fragt, geben Sie den vollständigen Pfad mit Laufwerksbuchstaben an, etwa `C:\Sites\shop`.
- Namen von Plänen und Dateien müssen auf jedem System funktionieren: kein `< > : " | ? *`, kein Name, der mit einem Punkt oder Leerzeichen endet, und keine reservierten Windows-Namen wie `CON` oder `NUL`. Namen, die sich nur in Groß- und Kleinschreibung unterscheiden (`CV.pdf` und `cv.pdf`), gelten als dieselbe Datei.
- Der Windows-Explorer kann keine Datei markieren, deren vollständiger Pfad 260 Zeichen oder länger ist. Wenn Sie ein solches Bildschirmfoto in seinem Ordner anzeigen, öffnet Allgreen stattdessen den Ordner. Um lange Pfade zu vermeiden, legen Sie Ihre Projekte in einen kurzen Ordner, etwa `C:\Tests\shop`.

## Wo werden meine Dateien aufbewahrt?

| Was | Desktop-App | Kommandozeile |
| --- | --- | --- |
| **Pläne** | `allgreen/`, im [Projektordner](/allgreen/de/reference/project-settings/#der-projektordner) | `allgreen/`, im [Projektordner](/allgreen/de/reference/project-settings/#der-projektordner) |
| **Geheimwerte** | der Schlüsselbund Ihres Computers | `allgreen/secrets.local.json` |
| **Durchläufe** (Berichte, Bildschirmfotos, Videos, Traces) | der Datenordner der App | `.allgreen/runs/`, neben `allgreen/` |

Im Datenordner der App liegen auch die Browser und ihr Protokoll: `~/Library/Application Support/Allgreen` unter macOS, `%LOCALAPPDATA%\Allgreen\data` unter Windows. Um Platz zu schaffen, löschen Sie alte Durchläufe auf der Seite Durchläufe.

Wird Ihr Projektordner synchronisiert (iCloud, Dropbox, OneDrive…), werden auch Ihre Pläne synchronisiert. Durchläufe und Geheimwerte bleiben auf jedem Computer. Ändern zwei Computer denselben Plan, sehen Sie vielleicht eine Konfliktkopie auf der Seite Pläne: Öffnen Sie sie zum Vergleichen und löschen Sie dann die, die Sie nicht wollen.

## Ist Allgreen kostenlos?

Ja. Es ist quelloffen, unter der [MIT-Lizenz](https://github.com/gregorybruneau/allgreen/blob/main/LICENSE): kostenlos nutzbar, auch für Kundenprojekte. Es läuft auf Ihrem Computer, ohne Konto und ohne Abonnement. Hilfe gibt es über [GitHub-Issues](https://github.com/gregorybruneau/allgreen/issues).

## Sprachen

Allgreen spricht Englisch, Französisch, Deutsch, Spanisch und Italienisch: die Oberfläche, die Sätze der Schritte und die Fehlermeldungen. Ändern Sie die Sprache mit dem Menü **Sprache** in der Seitenleiste oder mit `--lang` auf der Kommandozeile.

Deutsch, Spanisch und Italienisch wurden maschinell geschrieben und warten auf eine Durchsicht durch Muttersprachler. Wenn etwas seltsam klingt, sind Korrekturen willkommen: [Eröffnen Sie ein Issue](https://github.com/gregorybruneau/allgreen/issues).

## Ein Problem melden

Eröffnen Sie ein Issue auf [GitHub](https://github.com/gregorybruneau/allgreen/issues). Beschreiben Sie, was Sie getan haben, was Sie erwartet haben und was passiert ist, und fügen Sie die Meldung und das Bildschirmfoto des Fehlschlags hinzu, falls es eines gibt.

:::caution
Hängen Sie nie einen Trace, den Ordner `.allgreen/` oder `secrets.local.json` an: Sie können Ihre Passwörter enthalten. Prüfen Sie ein Bildschirmfoto, bevor Sie es teilen.
:::
