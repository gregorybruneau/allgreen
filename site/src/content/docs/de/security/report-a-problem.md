---
title: Ein Sicherheitsproblem melden
description: Wie Sie eine Schwachstelle vertraulich melden, welche Versionen abgedeckt sind und wie die Desktop-App heute signiert ist.
sidebar:
  order: 4
---

## Eine Schwachstelle melden

Bitte eröffnen Sie für ein Sicherheitsproblem kein öffentliches Issue. Verwenden Sie die GitHub-Schaltfläche **Report a vulnerability** im [Tab „Security“ des Repositorys](https://github.com/gregorybruneau/allgreen/security), um eine vertrauliche Meldung zu senden.

Beschreiben Sie, was Sie getan haben, was passiert ist und was Sie erwartet haben. Schritte zum Nachvollziehen helfen am meisten.

## Was zählt

Die Sicherheitsrichtlinie nennt drei Bereiche:

- **Der lokale Server** (`allgreen ui` und der der Desktop-App): Er darf nur der Seite antworten, die er geöffnet hat, auf diesem Computer. Siehe [Der lokale Server](/allgreen/de/security/local-server/).
- **Geheimwerte:** Ihre Werte dürfen nie in Berichte, die Ausgabe der Kommandozeile oder exportierte Tests gelangen. Siehe [Wie Geheimwerte aufbewahrt werden](/allgreen/de/security/secrets/).
- **Die KI-Verbindung** (`allgreen mcp`): Sie darf nichts außerhalb der Projekte lesen oder schreiben, die ihr gegeben wurden. Siehe [Was die KI sieht](/allgreen/de/ai/what-the-ai-sees/).

## Unterstützte Versionen

Unterstützt wird nur die neueste Version: Eine Korrektur kommt in einer neuen Version, nicht in einer älteren.

Jede Version wird aus dem GitHub-Workflow des Projekts mit der Herkunftsangabe von npm (Provenance) auf npm veröffentlicht. Damit können Sie prüfen, dass sie aus diesem Repository gebaut wurde. Die Installationsprogramme der Desktop-App hängen am [GitHub-Release](https://github.com/gregorybruneau/allgreen/releases) derselben Version.

## Wie sich das Projekt selbst prüft

- Jede Änderung wird von automatischen Tests geprüft, und die Abhängigkeiten, die Allgreen mitliefert, werden auf bekannte schwere Schwachstellen geprüft (`pnpm audit`).
- Dependabot schlägt jede Woche Aktualisierungen der Abhängigkeiten vor.
- Der Build der Desktop-App lädt Node herunter und prüft es gegen einen festen SHA-256-Fingerabdruck: Stimmt er nicht, bricht der Build ab.

## Die Signatur der Desktop-App heute

:::caution[Noch nicht für die Verteilung signiert]
- **macOS:** Die App ist „ad hoc“ signiert, ohne Entwicklerzertifikat, und nicht von Apple notarisiert. Sie ist noch nicht für die Verteilung geeignet: macOS kann das Öffnen verweigern oder Sie warnen.
- **Windows:** Das Installationsprogramm ist nicht signiert. Windows kann Sie warnen, dass der Herausgeber unbekannt ist.
:::

- **Woher die Builds kommen:** Die Desktop-App wird vom GitHub-Workflow des Projekts gebaut, der das Windows-Installationsprogramm 14 Tage lang als Build-Datei aufbewahrt. Nichts wird als Release veröffentlicht.

Beziehen Sie die App nur aus dem eigenen GitHub-Repository des Projekts.
