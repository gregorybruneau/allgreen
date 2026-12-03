---
title: Was Allgreen ist
description: "Die wenigen Begriffe, die Allgreen verwendet: Projekt, Plan, Schritt, Prüfung, Durchlauf, Bericht, Geheimwert, Anmeldeplan."
sidebar:
  order: 1
---

Allgreen ist eine Oberfläche für Playwright: eine App, mit der Sie Ihre Website testen, ohne Code zu schreiben. Sie beschreiben, was ein Besucher tut; Allgreen führt es in echten Browsern aus und sagt Ihnen, was funktioniert hat.

Unter der Haube ist alles, was Sie erstellen, ein gewöhnlicher [Playwright](https://playwright.dev/)-Test. Sie müssen Playwright nicht kennen. Für Entwickler nennt [Für Entwickler](/allgreen/de/teams/for-developers/) das Playwright-Wort für jeden dieser Begriffe.

## Die Begriffe auf einen Blick

- **[Projekt](/allgreen/de/start/first-project/)**: Ihre Website, ihre Adresse und die Browser und Geräte, auf denen getestet wird. Es liegt mit Ihren Plänen in einem Ordner `allgreen`.
  - **[Plan](/allgreen/de/start/first-plan/)**: ein Ablauf auf der Website, zum Beispiel „Eine Tasse kaufen“ oder „Anmelden“. Eine Datei pro Plan.
    - **[Schritt](/allgreen/de/write/steps/)**: etwas, das ein Besucher tut, zum Beispiel Auf die Schaltfläche „In den Warenkorb“ klicken. Er wirkt auf ein [Element](/allgreen/de/write/elements/) der Seite, benannt so, wie Sie es einer Kollegin gegenüber tun würden.
    - **[Prüfung](/allgreen/de/write/checks/)**: etwas, das zutreffen muss, zum Beispiel Prüfen, dass „1 Artikel“ sichtbar ist. Ohne Prüfungen beweist ein Plan nur, dass die Klicks funktioniert haben.
  - **[Anmeldeplan](/allgreen/de/write/sign-in-and-secrets/#der-anmeldeplan)**: der Plan, der sich anmeldet. Er läuft zuerst, und die anderen beginnen angemeldet.
  - **[Geheimwerte](/allgreen/de/write/sign-in-and-secrets/)**: Passwörter und andere Werte, die Pläne über ihren Namen verwenden. Ihr Wert bleibt auf Ihrem Computer.
- **[Durchlauf](/allgreen/de/run/running/)**: jeder Plan, in jedem Browser und auf jedem Gerät des Projekts, in echten Browsern auf Ihrem Computer.
  - **[Bericht](/allgreen/de/start/run-and-report/)**: das Ergebnis eines Durchlaufs, eine Zeile pro Plan, eine Spalte pro Browser und Gerät, jeder Fehlschlag in einem Satz erklärt.

## Weiter

[Allgreen installieren](/allgreen/de/start/install/).
