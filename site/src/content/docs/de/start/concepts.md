---
title: Was Allgreen ist
description: Die wenigen Begriffe, die Allgreen verwendet (Projekt, Plan, Schritt, Prüfung, Durchlauf, Bericht, Geheimwert, Anmeldeplan), und was jeder davon in Playwright ist.
sidebar:
  order: 1
---

Allgreen ist eine Oberfläche für Playwright: eine App, mit der Sie Ihre Website testen, ohne Code zu schreiben. Sie beschreiben in einfachen Worten, was ein Besucher tut; Allgreen führt es in echten Browsern aus und sagt Ihnen in einfachen Worten, was funktioniert hat und was nicht.

Unter der Haube ist alles, was Sie erstellen, ein gewöhnlicher [Playwright](https://playwright.dev/)-Test. Sie müssen Playwright nicht kennen, um Allgreen zu nutzen. Kennt sich aber jemand aus Ihrem Team damit aus, finden Sie auf dieser Seite beide Begriffswelten.

## Die Begriffe auf einen Blick

- **Projekt**: Ihre Website, ihre Adresse und die Browser und Geräte, auf denen getestet wird.
  - **Plan**: ein Ablauf auf der Website, zum Beispiel „Eine Tasse kaufen“ oder „Anmelden“.
    - **Schritt**: etwas, das ein Besucher tut, zum Beispiel Auf die Schaltfläche „In den Warenkorb“ klicken.
    - **Prüfung**: etwas, das zutreffen muss, zum Beispiel Prüfen, dass „1 Artikel“ sichtbar ist.
  - **Anmeldeplan**: der Plan, der sich anmeldet; er läuft vor den anderen.
  - **Geheimwerte**: Passwörter und andere Werte, die getrennt von den Plänen aufbewahrt werden.
- **Durchlauf**: jeder Plan, in jedem Browser und auf jedem Gerät des Projekts.
  - **Bericht**: das Ergebnis eines Durchlaufs, eine Zeile pro Plan, eine Spalte pro Browser und Gerät.

## Projekt

Ein **Projekt** ist die Website, die Sie testen: ihre **Adresse der Website**, die Browser (Chromium, Firefox, WebKit) und die Geräte (ein Computer, Telefone, Tablets), auf denen Sie sie testen, sowie einige Einstellungen zur Ausführung. Es liegt zusammen mit Ihren Plänen in einem Ordner `allgreen`, sodass Sie es kopieren, teilen oder in git aufbewahren können.

In Playwright ist das Projekt die [Konfigurationsdatei](https://playwright.dev/docs/test-configuration) `playwright.config.ts`.

Siehe [Ihr erstes Projekt](/allgreen/de/start/first-project/) und [Projekteinstellungen](/allgreen/de/reference/project-settings/).

## Plan

Ein **Plan** ist ein Ablauf auf Ihrer Website, vom Anfang bis zum Ende: den Shop aufrufen, eine Tasse in den Warenkorb legen, prüfen, dass im Warenkorb „1 Artikel“ steht. Jeder Plan ist eine Datei in `allgreen/plans/`.

In Playwright ist ein Plan ein **Test**: ein `test(…)` in einer Testdatei.

Siehe [Ihr erster Plan](/allgreen/de/start/first-plan/).

## Schritt

Ein **Schritt** ist etwas, das ein Besucher tut: eine Seite aufrufen, auf eine Schaltfläche klicken, ein Feld ausfüllen, in einer Liste auswählen. Sie wählen ihn aus Menüs aus, und Allgreen zeigt ihn als Satz an. Die meisten Schritte wirken auf ein **Element** der Seite, das Sie so beschreiben, wie Sie es einer Kollegin beschreiben würden: „die Schaltfläche **Anmelden**“.

In Playwright ist jeder Schritt ein [`test.step`](https://playwright.dev/docs/api/class-test#test-step), benannt nach seinem Satz, und ein Element wird mit den [Suchfunktionen für Elemente](https://playwright.dev/docs/locators) von Playwright gefunden, etwa `getByRole`.

Siehe [Schritte schreiben](/allgreen/de/write/steps/) und [Das richtige Element finden](/allgreen/de/write/elements/).

## Prüfung

Eine **Prüfung** ist ein Schritt, der erfolgreich ist oder fehlschlägt: „die Bestätigungsmeldung wird angezeigt“, „die Adresse endet mit /danke“, „die Seite sieht genauso aus wie beim letzten Mal“. Erst Prüfungen machen einen Plan nützlich: Ohne sie beweist ein Plan nur, dass die Klicks funktioniert haben.

In Playwright ist eine Prüfung eine `expect`-[Assertion](https://playwright.dev/docs/test-assertions), zum Beispiel [`toBeVisible`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-be-visible).

Siehe [Prüfungen](/allgreen/de/write/checks/) und [Aussehen prüfen](/allgreen/de/write/looks/).

## Durchlauf

Ein **Durchlauf** spielt Ihre Pläne in echten Browsern ab, auf Ihrem Computer, in **jedem Browser mit jedem Gerät** des Projekts. Drei Browser und zwei Geräte ergeben sechs Ergebnisse pro Plan.

In Playwright ist ein Durchlauf [`playwright test`](https://playwright.dev/docs/test-cli), mit einem [Projekt](https://playwright.dev/docs/test-projects#configure-projects-for-multiple-browsers) pro Paar aus Browser und Gerät. Telefone und Tablets sind die [emulierten Geräte](https://playwright.dev/docs/emulation#devices) von Playwright.

Siehe [Ihre Pläne ausführen](/allgreen/de/run/running/).

## Bericht

Der **Bericht** zeigt das Ergebnis eines Durchlaufs in einfachen Worten: eine Zeile pro Plan, eine Spalte pro Browser und Gerät, und in jedem Feld **Erfolgreich** oder **Fehlgeschlagen**. Ein fehlgeschlagenes Feld nennt den Schritt, der fehlgeschlagen ist, sagt in einem Satz, warum, und zeigt ein Bildschirmfoto, ein Video und den Trace.

In Playwright wird der Bericht aus den Testergebnissen erstellt, mit dem [Bildschirmfoto](https://playwright.dev/docs/screenshots), dem [Video](https://playwright.dev/docs/videos) und dem [Trace](https://playwright.dev/docs/trace-viewer), die Playwright für einen fehlgeschlagenen Test aufbewahrt.

Siehe [Ausführen und den Bericht lesen](/allgreen/de/start/run-and-report/) und [Einen Fehlschlag verstehen](/allgreen/de/run/understand-a-failure/).

## Geheimwert

Ein **Geheimwert** ist ein Wert, den ein Plan verwendet, der aber nicht darin stehen darf: ein Passwort, eine Kartennummer für eine Testzahlung. Pläne verwenden ihn über seinen Namen (zum Beispiel `PASSWORD`); sein Wert bleibt auf Ihrem Computer und wird nie angezeigt oder exportiert.

In Playwright ist ein Geheimwert eine Umgebungsvariable (`ALLGREEN_PASSWORD`), die der Test liest.

Siehe [Geheimwerte und Anmeldung](/allgreen/de/write/sign-in-and-secrets/).

## Anmeldeplan

Der **Anmeldeplan** ist der Plan, der sich anmeldet. Er läuft zuerst, und jeder andere Plan beginnt angemeldet mit der Sitzung, die er geöffnet hat. So schreiben Sie die Schritte zur Anmeldung nur einmal.

In Playwright ist er ein Setup-Projekt, von dem die anderen [abhängen](https://playwright.dev/docs/test-projects#dependencies) und das seine Sitzung mit [`storageState`](https://playwright.dev/docs/api/class-testoptions#test-options-storage-state) speichert: das [Authentifizierungsmuster](https://playwright.dev/docs/auth) von Playwright.

Siehe [Der Anmeldeplan](/allgreen/de/write/sign-in-and-secrets/#der-anmeldeplan).

## Weiter

[Allgreen installieren](/allgreen/de/start/install/).
