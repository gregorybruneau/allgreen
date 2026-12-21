---
title: Wie Geheimwerte aufbewahrt werden
description: Wo Allgreen die Werte von Geheimwerten aufbewahrt, wie es sie verdeckt, was sie trotzdem zeigen kann, und gute Gewohnheiten.
sidebar:
  order: 2
---

Ein Geheimwert ist ein privater Wert, den Ihre Pläne verwenden, etwa ein Passwort. Diese Seite erklärt, wie Allgreen ihn schützt. Wie Sie Geheimwerte hinzufügen und verwenden, lesen Sie unter [Geheimwerte und Anmeldung](/allgreen/de/write/sign-in-and-secrets/).

## Wo die Werte aufbewahrt werden

**In der Desktop-App** liegen die Werte im Schlüsselbund Ihres Computers, dem Passwortspeicher des Systems: der Anmeldeinformationsverwaltung unter Windows, dem Schlüsselbund unter macOS. Jedes Projekt hat einen eigenen Eintrag unter dem Namen „Allgreen“. Im Projektordner wird nichts über Geheimwerte geschrieben.

**Mit der Kommandozeile** liegen die Werte in `allgreen/secrets.local.json` in Ihrem Projektordner. Unter macOS und Linux schreibt Allgreen die Datei so, dass nur Ihr Benutzerkonto sie lesen kann; unter Windows schützen sie die Berechtigungen Ihres Ordners. `allgreen init` legt außerdem eine `.gitignore` in `allgreen/` an, damit Git die Datei auslässt.

:::caution
`secrets.local.json` enthält die Werte im Klartext. Teilen Sie sie nicht, senden Sie sie nicht und kopieren Sie sie nicht in einen geteilten Ordner. Wird Ihr Projektordner mit einem Cloud-Speicher synchronisiert, wird auch diese Datei synchronisiert.
:::

Ein Geheimwert ist eine einzige Textzeile: Allgreen lehnt Zeilenumbrüche, Tabulatoren und andere unsichtbare Zeichen ab.

## Wie sie verdeckt werden

- **In Plänen** enthält ein Schritt nur den Namen des Geheimwerts, geschrieben `{{NAME}}`, nie den Wert.
- **Im Editor und in Berichten** zeigt ein Schritt, der einen Geheimwert verwendet, `••••`, zum Beispiel: „Passwort“ mit •••• ausfüllen.
- **In Berichten, Meldungen und der Ausgabe der Kommandozeile** ersetzt Allgreen den Wert jedes gespeicherten Geheimwerts, den es findet, durch `••••`, selbst wenn ein Schritt diesen Wert im Klartext eingegeben hat, statt den Geheimwert zu verwenden. Es erkennt den Wert auch in den Schreibweisen, in denen Fehlermeldungen und Webadressen ihn wiedergeben. Ein Passwort, das nie als Geheimwert gespeichert wurde, wird nirgends verdeckt.
- **Auf der Seite Geheimwerte** wird ein gespeicherter Wert nie wieder angezeigt, nicht einmal Ihnen.
- **In exportierten Playwright-Tests** wird ein Geheimwert aus einer Umgebungsvariablen gelesen, `ALLGREEN_<NAME>`, und nie in den Test geschrieben.
- **Für eine KI** liest oder setzt kein Werkzeug einen Wert. Siehe [Was die KI sieht](/allgreen/de/ai/what-the-ai-sees/).

## Was einen Geheimwert trotzdem zeigen kann

Das Verdecken wirkt auf Text, den Allgreen schreibt. Manche Dateien zeichnen auf, was im Browser passiert ist, und können einen Wert im Klartext enthalten:

- **Traces.** Ein Trace zeichnet alles auf, was der Browser getan hat, auch die Eingaben. Teilen Sie einen Trace nur mit Personen, denen Sie vertrauen.
- **Bildschirmfotos und Videos.** Sie zeigen, was die Seite gezeigt hat. Ein Passwortfeld zeigt Punkte, aber ein Geheimwert, der in ein gewöhnliches Feld eingegeben wurde, ist lesbar.
- **Netzwerkdateien.** Jeder fehlgeschlagene Plan behält in einer `.har`-Datei alles, was die Seite gesendet und empfangen hat (jeder Plan, wenn Sie es verlangt haben): was in ein Formular getippt wurde, Passwörter eingeschlossen, und die Sitzungs-Cookies. Teilen Sie sie nur mit jemandem, dem Sie vertrauen.
- **Gespeicherte Anmeldesitzungen.** Nach dem Anmeldeplan behält der Durchlauf die angemeldete Sitzung, damit die anderen Pläne angemeldet beginnen. Wer diese Datei hat, kann als Testkonto handeln, bis die Sitzung abläuft. Nur die neueste Sitzung bleibt: Meldet sich ein Durchlauf an, werden die Sitzungen der früheren Durchläufe gelöscht (ihre Berichte bleiben).
- **Die eigenen Dateien von Playwright**, etwa die Fehlernotizen, die es neben einen Fehlschlag schreibt, und sein Rohbericht, wenn ein Durchlauf unterbrochen wird.

Diese Dateien bleiben im Ordner der Durchläufe, auf Ihrem Computer.

## Der Ordner der Durchläufe

- **Mit der Kommandozeile** liegen die Durchläufe in `.allgreen/runs/` in Ihrem Projektordner. Allgreen legt eine `.gitignore` in `.allgreen/` an, die dessen ganzen Inhalt aus Git heraushält. Teilen Sie den Ordner `.allgreen/` nicht.
- **In der Desktop-App** liegen die Durchläufe im Datenordner der App, außerhalb Ihres Projekts: `~/Library/Application Support/Allgreen` unter macOS, `%LOCALAPPDATA%\Allgreen\data` unter Windows.

Allgreen löscht alte Durchläufe nicht für Sie. Löschen Sie die, die Sie nicht mehr brauchen, vor allem solche, deren Traces einen Geheimwert zeigen können.

## Gute Gewohnheiten

- **Testen Sie mit einem Testkonto**, nicht mit Ihrem eigenen oder dem eines Kunden. Gelangt ein Wert über einen Trace oder ein Bildschirmfoto nach außen, richtet er wenig Schaden an.
- **Testen Sie eine Testumgebung** (eine Staging-Website), wenn Sie eine haben, statt der Live-Website.
- **Verwenden Sie einen Geheimwert für alles Private**, auch für eine Test-E-Mail-Adresse, die Sie lieber nicht teilen: Pläne werden oft geteilt, und eine KI liest sie vollständig.
- **Löschen Sie einen Geheimwert** auf der Seite Geheimwerte, wenn Sie ihn nicht mehr brauchen.
