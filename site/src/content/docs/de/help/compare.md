---
title: Allgreen und andere No-Code-Werkzeuge
description: Allgreen ist eine Schicht über Playwright, kein Konkurrent. Wie es sich mit den anderen No-Code-Werkzeugen auf Basis von Playwright vergleicht, nach dem, was jedes Projekt über sich selbst sagt.
sidebar:
  order: 2
---

**Allgreen ist keine Alternative zu Playwright: Es baut darauf auf.** Jeder Plan läuft als echter Playwright-Test in den Browsern von Playwright und lässt sich als ganz normaler Playwright-Code exportieren. Wenn Sie bereits Playwright-Tests schreiben, ersetzt Allgreen sie nicht; es lässt die Menschen um Sie herum ebenfalls Tests schreiben und lesen.

Fair ist deshalb der Vergleich mit den anderen Werkzeugen, die eine No-Code-Schicht über Playwright legen. Jede Zeile unten stammt aus den eigenen Seiten des Projekts; ein „?“ bedeutet, dass diese Seiten es nicht sagten, nicht, dass die Antwort Nein lautet.

## Im Vergleich

<div class="compare">

| | Allgreen | WrightTest | Assuremind | INGenious |
| --- | --- | --- | --- | --- |
| Wie man einen Test schreibt | Schritte aus Listen gewählt oder in einem Browser aufgenommen | Ohne Code (Low-Code: auch API- und SQL-Schritte) | Schritte in einfachem Englisch, von einem KI-Modell in Code umgewandelt | „No Code/Low Code“-IDE |
| Wo es läuft | Ihr Computer: Desktop-App oder Kommandozeile, ohne Konto | Selbst gehosteter Server (Docker Compose), mit Benutzerkonten | Ihr Computer, ohne Konto; ein KI-Anbieter (Cloud-Schlüssel oder lokales Ollama) für die Schritte, die es schreibt, keiner für aufgenommene Tests | Ihr Computer: eine IDE und eine Kommandozeile, in Java geschrieben |
| Browser | Chromium, Firefox, WebKit sowie das auf dem Computer installierte Chrome oder Edge | Chromium als Ausführungsumgebung genannt; WebKit ebenfalls installiert; Firefox nicht erwähnt | Chromium, Firefox, WebKit | Standardmäßig Chromium, Chrome- und Edge-Kanäle; Firefox und WebKit nicht angegeben |
| Smartphones und Tablets | Jedes Gerät, das Playwright emuliert, und eine Bildschirmgröße des Computers nach Wahl | Voreinstellungen (iPhone 15, Pixel 7, iPad, …) | Jeder Playwright-Gerätename (z. B. iPhone 15 Pro, Pixel 7) | Emulationsoptionen (Fenstergröße, Touch, Mobil, User-Agent) |
| Bericht für Nicht-Entwickler | Ja: bestanden oder fehlgeschlagen je Browser und Gerät, Schritte als Sätze, Screenshots und Videos | ? (Schrittergebnisse, Screenshots, Traces, ein Dashboard) | ? (in seinem Studio: bestanden oder fehlgeschlagen, Schritte, Screenshots, Videos, visuelle Diffs, Lighthouse-Metriken) | ? (HTML- und Extent-Berichte, Playwright-Traces, Videos) |
| Export als Playwright-Code | Ja: ein Zip aus der App oder `allgreen export` | Ja: `.spec.ts` oder ein Playwright-Projekt als Zip | ? (es erzeugt Playwright-Code; Export nicht angegeben) | ? (es läuft auf Playwright für Java; Export nicht angegeben) |
| Von einer KI steuerbar (MCP) | Ja | Ja (lokaler MCP-Server) | ? (es nutzt Playwright MCP, um die Seite zu sehen; kein MCP-Server für andere Apps beschrieben) | Ja (MCP-Server) |
| Sprachen der Oberfläche | Englisch, Französisch, Deutsch, Spanisch, Italienisch | Englisch und Russisch, weitere als Sprachpakete | ? | ? |
| Lizenz | MIT | Source-available (WrightTest Source-Available License v1.0) | Apache-2.0 (npm-Paket) | MIT |

</div>

Geprüft am 2026-12-01, anhand dieser Quellen:

- WrightTest: [README](https://github.com/AlexFilippov-it/wrighttest), [Benutzerhandbuch](https://github.com/AlexFilippov-it/wrighttest/blob/main/docs/user-guide.md) und [LICENSE](https://github.com/AlexFilippov-it/wrighttest/blob/main/LICENSE).
- Assuremind: [Website](https://assuremind.in/), [Dokumentation](https://assuremind.in/documentation) und das [npm-Paket](https://www.npmjs.com/package/assuremind) (Lizenz).
- INGenious: [README](https://github.com/ing-bank/INGenious), [Browserkonfiguration](https://ing-bank.github.io/ingenious-doc/browsertesting/config/), [Berichte](https://ing-bank.github.io/ingenious-doc/hiddengems/playwrightreporting/), [MCP-Server](https://ing-bank.github.io/ingenious-doc/ai/mcpserver/).

Projekte ändern sich schnell. Wenn eine Zeile veraltet ist, [sagen Sie es uns](/allgreen/de/help/faq/#ein-problem-melden).

## Wo die anderen voraus sind

- **Ein gemeinsamer Server für ein Team**: WrightTest läuft auf einem Server mit Benutzerkonten und einem Dashboard. Allgreen läuft auf dem Computer jeder einzelnen Person; ein Team teilt Pläne über den Projektordner (zum Beispiel in Git).
- **Aus einem Satz schreiben**: Assuremind macht mit einem KI-Modell aus einer Beschreibung in einfachem Englisch einen Test. In Allgreen wählen Sie jeden Schritt selbst oder [bitten eine verbundene KI](/allgreen/de/ai/overview/), den Plan für Sie zu schreiben.
- **Mehr Emulationseinstellungen**: INGenious nennt Chrome- und Edge-Kanäle und Emulationsoptionen wie Touch und User-Agent. Allgreen läuft ebenfalls im echten Chrome oder Edge und stellt Sprache, Zeitzone, Dunkelmodus und die Bildschirmgröße des Computers ein (siehe [Projekteinstellungen](/allgreen/de/reference/project-settings/)), hat aber weniger Emulationsoptionen und kann noch keinen Standort einstellen (siehe [Playwright-Abdeckung](/allgreen/de/reference/playwright-coverage/)).

## Ehrliche Grenzen von Allgreen

- „Safari“ bedeutet WebKit, gesteuert von Playwright, nicht das echte Safari.
- „iPhone“ bedeutet Emulation in einem Desktop-Browser (Bildschirmgröße, Touch, User-Agent), kein echtes Telefon.
- Der Rekorder arbeitet in Chromium in der Größe Computer, nimmt Aktionen auf, aber keine Prüfungen, und kann eine sehr schnelle Aktion direkt nach dem Laden einer Seite verpassen.
- Allgreen deckt noch nicht alles ab, was Playwright kann: [Playwright-Abdeckung](/allgreen/de/reference/playwright-coverage/) listet, was abgedeckt ist und was als Nächstes kommt.
