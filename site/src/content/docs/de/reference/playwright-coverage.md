---
title: Abdeckung von Playwright
description: Wie viel von Playwright Sie mit Allgreen ohne Code nutzen können, und wie das gemessen wird.
sidebar:
  order: 5
---

Das Ziel von Allgreen ist, dass Menschen, die keinen Code schreiben, **ganz Playwright** nutzen können, das Testwerkzeug, auf dem es läuft. Um zu wissen, wie weit es ist, führt es eine Liste aller Fähigkeiten, die Playwright jemandem bietet, der Tests schreibt, und bewertet jede.

## Wie gemessen wird

Jede Fähigkeit von Playwright 1.65 (seine Seiten, Elemente, Prüfungen und Testoptionen) bekommt eine von vier Bewertungen:

- **Abgedeckt**: Sie können es in Allgreen tun.
- **Teilweise abgedeckt**: Sie können einen Teil davon tun.
- **Noch nicht**: geplant, noch nicht vorhanden.
- **Absichtlich ausgelassen**: Technik für Entwickler oder gegen das Versprechen „ohne Code“. Diese werden nicht gezählt.

Der Wert ist (abgedeckt + die Hälfte von teilweise abgedeckt) ÷ (abgedeckt + teilweise abgedeckt + noch nicht). Ein automatischer Test prüft, dass die Zusammenfassung zur Liste passt.

## Wo es steht

**68 %** von Playwright heute: 78 Fähigkeiten abgedeckt, 6 teilweise abgedeckt, 36 noch nicht, 20 ausgelassen.

| Bereich | Abdeckung |
| --- | --- |
| Aktionen | 100 % |
| Berichte und Fehlersuche | 100 % |
| Elemente finden | 88 % |
| Ausführung | 88 % |
| Navigation | 80 % |
| Seiten, Tabs, Rahmen, Dialoge | 79 % |
| Prüfungen | 74 % |
| Tests schreiben | 70 % |
| Sitzungen und Anmeldung | 33 % |
| Testdaten und Wiederverwendung | 33 % |
| Browser und Gerät | 17 % |
| Netzwerk und APIs | 0 % |

## Was das für Sie bedeutet

- **Gut abgedeckt:** alles, was Sie auf einer Seite tun (klicken, eingeben, auswählen, ziehen, hochladen…), Elemente finden, die meisten Prüfungen, Tabs, Dialoge, Downloads, Rahmen, Ausführung und Berichte.
- **Als Nächstes:** Browser-Einstellungen wie Sprache, Zeitzone, dunkles Design oder Fenstergröße; mehrere angemeldete Personen; ändern, was das Netzwerk antwortet; einen Plan für jede Zeile einer Tabelle ausführen.
- **Ausgelassen:** Dinge, die nur in Code sinnvoll sind, etwa Mausbewegungen nach Koordinaten oder eigene Berichtsformate. Dafür [exportieren Sie Ihre Pläne](/allgreen/de/guides/export-ci/) und geben sie einem Entwickler.

Die vollständige Liste, Fähigkeit für Fähigkeit, mit dem, was Allgreen jeweils bietet: [docs/playwright-coverage.md auf GitHub](https://github.com/gregorybruneau/allgreen/blob/main/docs/playwright-coverage.md).
