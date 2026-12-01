---
title: Allgreen und andere Werkzeuge
description: Wie sich Allgreen mit anderen No-Code-Werkzeugen für Playwright und mit dem eigenen Codegen von Playwright vergleicht, nach dem, was jedes Projekt über sich selbst sagt.
sidebar:
  order: 2
---

Allgreen ist nicht der einzige Weg, Playwright-Tests zu erstellen, ohne sie von Hand zu schreiben. Hier sehen Sie, wie es sich mit den offenen Projekten vergleicht, die ihm am nächsten sind, und mit dem eigenen Rekorder von Playwright. Jede Zeile stammt von den eigenen Seiten des Projekts; ein „?“ bedeutet, dass diese Seiten nichts dazu sagen, nicht, dass die Antwort Nein ist.

## Die Tabelle

| Projekt | Ohne Code | Lokal, ohne Konto | Browser / Geräte | Bericht für Nicht-Entwickler | Export nach Playwright | Von einer KI steuerbar (MCP) | Lizenz |
| --- | --- | --- | --- | --- | --- | --- | --- |
| WrightTest | Ja | Selbst gehostet (Docker Compose); hat Benutzerkonten | Chromium als Ausführung genannt; Geräte-Vorlagen (iPhone 15, Pixel 7, iPad, …) | ? (Ergebnisse pro Schritt, Bildschirmfotos, Traces, ein Dashboard) | Ja (`.spec.ts` oder ein Playwright-Projekt als `.zip`) | Ja (lokaler stdio-MCP-Server) | Quelltext einsehbar (WrightTest Source-Available License v1.0) |
| Assuremind | Ja (Schritte in einfachem Englisch, von einem KI-Modell in Code umgewandelt) | Ja („No accounts, no cloud setup“); ein KI-Anbieter ist nötig (Cloud-API-Schlüssel oder lokales Ollama) | Chromium, Firefox, WebKit; Geräte-Emulation (iPhone, Pixel, iPad, Galaxy) | ? (Berichte in seinem Studio; Allure-HTML-Berichte) | ? (es erzeugt Playwright-Code; Export nicht angegeben) | ? (es nutzt Playwright MCP, um Code zu erzeugen; kein MCP-Server angegeben) | Apache-2.0 |
| INGenious | „No Code/Low Code“ (eine IDE) | ? | Kanäle Chrome und Edge genannt; andere nicht angegeben; Emulationsoptionen (Viewport, Touch, Mobil, User-Agent) | ? (eingebaute HTML- und Extent-Berichte) | ? | Ja (MCP-Server) | MIT |
| Playwright codegen | Nein: Es zeichnet Ihre Aktionen als Testcode auf | Ja (ein lokales Befehlszeilenwerkzeug, kein Konto) | Chromium, Firefox, WebKit (`--browser`); Geräte-Emulation (`--device`) | ? (es erzeugt Code) | Ja (JavaScript, Python, C#, Java) | ? | Apache-2.0 |
| Allgreen | Ja | Ja | Chromium, Firefox, WebKit; Computer und die emulierten Geräte von Playwright (Firefox hat keine Mobil-Emulation) | Ja (erfolgreich/fehlgeschlagen pro Browser und Gerät, Schritte als Sätze, Bildschirmfotos) | Ja (`allgreen export`) | Ja (`allgreen mcp`) | MIT |

„?“ bedeutet, dass die eigenen Seiten des Projekts nichts dazu sagen. Geprüft am 28.11.2026, anhand dieser Quellen:

- WrightTest: [README](https://github.com/AlexFilippov-it/wrighttest) und [LICENSE](https://github.com/AlexFilippov-it/wrighttest/blob/main/LICENSE).
- Assuremind: [README des npm-Pakets](https://www.npmjs.com/package/assuremind) und [Website](https://assuremind.in/).
- INGenious: [README](https://github.com/ing-bank/INGenious), [Browser-Konfiguration](https://ing-bank.github.io/ingenious-doc/browsertesting/config/), [Berichte](https://ing-bank.github.io/ingenious-doc/hiddengems/playwrightreporting/), [MCP-Server](https://ing-bank.github.io/ingenious-doc/ai/mcpserver/).
- Playwright codegen: [Dokumentation](https://playwright.dev/docs/codegen), `npx playwright codegen --help` (Playwright 1.65.1), [Lizenz](https://github.com/microsoft/playwright/blob/main/LICENSE).

Projekte ändern sich schnell. Ist eine Zeile veraltet, [sagen Sie es uns](/allgreen/de/help/faq/#ein-problem-melden).

## Allgreen und der Codegen von Playwright

[Codegen](https://playwright.dev/docs/codegen) ist der Rekorder, der mit Playwright geliefert wird: Sie klicken sich durch Ihre Website, und er schreibt den Testcode für Sie. **Im Browser aufnehmen** in Allgreen nutzt genau denselben Rekorder, macht aus Ihren Aktionen aber Schritte in einfachen Worten statt Code.

Was anders ist:

- **Was Sie erhalten**: Codegen liefert Code, den Entwickler aufbewahren und bearbeiten. Allgreen liefert einen Plan aus Sätzen, den Sie in Menüs bearbeiten, und kann ihn bei Bedarf als Playwright-Code [exportieren](/allgreen/de/teams/export-ci/).
- **Prüfungen**: Der Rekorder von Allgreen nimmt nur Aktionen auf; die Prüfungen fügen Sie im Editor aus einer Liste hinzu (siehe [Prüfungen](/allgreen/de/write/checks/)).
- **Ausführen und Lesen**: Codegen hört beim Code auf; Sie führen ihn mit Playwright aus und lesen den Bericht von Playwright. Allgreen führt die Pläne in jedem Browser auf jedem Gerät des Projekts aus und zeigt einen Bericht in einfachen Worten.
- **Passwörter**: Allgreen bewahrt, was Sie in ein Passwortfeld eingeben, als [Geheimwert](/allgreen/de/write/sign-in-and-secrets/) auf, nie im Plan.

Was gleich ist: Beide laufen auf Ihrem Computer, brauchen kein Konto und verwenden die Browser von Playwright.

## Ehrliche Grenzen von Allgreen

- „Safari“ bedeutet WebKit, gesteuert von Playwright, nicht das echte Safari.
- „iPhone“ bedeutet Emulation in einem Desktop-Browser (Bildschirmgröße, Touch, User-Agent), kein echtes Telefon.
- Der Rekorder arbeitet in Chromium in der Computer-Größe, nimmt Aktionen auf, aber keine Prüfungen, und kann eine sehr schnelle Aktion direkt nach dem Laden einer Seite verpassen.
- Allgreen deckt noch nicht alles ab, was Playwright kann: [Abdeckung von Playwright](/allgreen/de/reference/playwright-coverage/) listet, was abgedeckt ist und was als Nächstes kommt.
