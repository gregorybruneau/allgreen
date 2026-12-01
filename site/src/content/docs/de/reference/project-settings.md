---
title: Projekteinstellungen
description: Jede Einstellung eines Projekts und was ein Projektordner enthält.
sidebar:
  order: 4
---

Öffnen Sie **Projekteinstellungen** in der Seitenleiste. Ändern Sie, was nötig ist, und klicken Sie dann auf **Speichern**. Die Einstellungen gelten für jeden Plan des Projekts.

![Projekteinstellungen](../../../../assets/screens/de/project-settings.png)

## Die Website

| Einstellung | Was sie ist |
| --- | --- |
| **Name des Projekts** | Der in Allgreen angezeigte Name, 1 bis 120 Zeichen. |
| **Adresse der Website** | Die Adresse, bei der jeder Plan beginnt, zum Beispiel `https://shop.example.com`. Sie muss mit `http://` oder `https://` beginnen und darf keinen Benutzernamen und kein Passwort enthalten. Ein Schritt **Eine Seite aufrufen** hängt seine Adresse der Seite daran an: `/cart` öffnet `https://shop.example.com/cart`. |

## Browser und Geräte

| Einstellung | Was sie ist |
| --- | --- |
| **Browser** | Chromium, Firefox und WebKit (die Engine, auf der Safari aufbaut). Mindestens einer. |
| **Geräte** | **Computer** (ein Desktop-Fenster, 1440×900) und jedes Telefon oder Tablet, das Playwright kennt. Mindestens eines. Telefone und Tablets werden emuliert, sie sind nicht echt. |

Jeder Plan läuft in jedem Browser mit jedem Gerät. Firefox kann keine Telefone emulieren: Diese Ergebnisse zeigen **Entfällt**. Siehe [Ihre Pläne ausführen](/allgreen/de/guides/running/).

## Anmeldung

| Einstellung | Was sie ist |
| --- | --- |
| **Die Website verlangt ein Passwort, bevor sie etwas anzeigt** | Für eine Website hinter einem Anmeldefenster des Browsers (HTTP-„Basic“-Authentifizierung). Füllen Sie dann **Benutzername** aus und in **Passwort** den Namen des Geheimwerts, der das Passwort enthält. |
| **Anmeldeplan** | Ein Plan, der vor den anderen läuft, damit sie angemeldet beginnen. Standardmäßig **Keiner**. |

Siehe [Geheimwerte und Anmeldung](/allgreen/de/guides/secrets-and-sign-in/).

## Ausführung

| Einstellung | Was sie ist | Standard |
| --- | --- | --- |
| **Neue Versuche nach einem Fehlschlag** | 0, 1 oder 2. Ein fehlgeschlagener Plan wird so oft erneut versucht, bevor er als fehlgeschlagen gilt, oder als **Erfolgreich, instabil**, wenn ein neuer Versuch erfolgreich ist. | 1 |
| **Geduld (Sekunden)** | Wie lange ein Schritt auf ein Element oder eine Prüfung wartet, bevor er fehlschlägt, von 1 bis 60. | **Standard**: 10 Sekunden für Aktionen, 5 für Prüfungen |
| **Nach so vielen Fehlschlägen anhalten** | Der Durchlauf hält nach so vielen fehlgeschlagenen Ergebnissen an. | Leer: Der Durchlauf geht bis zum Ende |

Manche Grenzen sind fest: Das Öffnen einer Seite darf bis zu 30 Sekunden dauern und ein Versuch eines Plans bis zu 2 Minuten.

## Überraschungen

| Einstellung | Was sie ist |
| --- | --- |
| **Wenn dies erscheint** / **Hierauf klicken, um es zu schließen** | Etwas, das auf jeder Seite erscheinen kann (ein Cookie-Banner, ein Newsletter-Fenster), und das Element, das es schließt. Allgreen schließt es, sobald es im Weg ist, in jedem Plan. Bis zu 10. |
| **Fehlschlagen, wenn die Seite einen Fehler hat** | Ein Fehler im Code der Seite (JavaScript) lässt den Schritt fehlschlagen, in dem er auftritt. Standardmäßig ausgeschaltet. |

Siehe [Überraschungen](/allgreen/de/guides/surprises/).

## Der Projektordner

Ein Projekt ist ein Ordner auf Ihrem Computer. Allgreen bewahrt alles, was es braucht, in einem Ordner `allgreen` darin auf:

```
your-project/
└── allgreen/
    ├── project.json         die Projekteinstellungen
    ├── plans/               eine Datei pro Plan, etwa checkout.json
    ├── files/               die Dateien, die Ihre Pläne hochladen
    ├── references/          die Referenzbilder der Prüfungen „sieht gleich aus“
    ├── secrets.local.json   Werte der Geheimwerte (nur Kommandozeile)
    └── .gitignore           hält secrets.local.json aus Git heraus
```

- **`plans/`**: Jeder Plan ist eine `.json`-Datei. Über ihren Dateinamen (ohne `.json`) nennt die Kommandozeile den Plan, zum Beispiel `allgreen run checkout`.
- **`files/`**: Wenn ein Schritt eine Datei hochlädt, kopiert Allgreen sie hierher, damit der Plan sie auf jedem Computer findet.
- **`references/`**: ein Bild pro Prüfung, Browser, Gerät und System, erstellt beim ersten Durchlauf jeder Prüfung „sieht gleich aus“.
- **`secrets.local.json`**: nur mit der Kommandozeile. Die Desktop-App bewahrt Geheimwerte stattdessen im Schlüsselbund Ihres Computers auf.

Sie können den Ordner `allgreen` mit Ihrem Team teilen, zum Beispiel über Git oder einen synchronisierten Ordner, aber **teilen Sie nie `secrets.local.json`**.

Durchläufe werden getrennt von den Plänen aufbewahrt: mit der Kommandozeile in `.allgreen/runs/` neben `allgreen/`, mit der Desktop-App im eigenen Datenordner der App. Siehe [wo Dateien aufbewahrt werden](/allgreen/de/help/faq/#wo-werden-meine-dateien-aufbewahrt).

:::caution
`.allgreen/` enthält Traces, Bildschirmfotos und gespeicherte Anmeldesitzungen, die Geheimwerte im Klartext enthalten können. Teilen Sie es nicht.
:::
