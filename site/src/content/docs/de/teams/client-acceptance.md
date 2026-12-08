---
title: Abnahmetest für einen Kunden
description: "Prüfen Sie eine Website vor der Übergabe und schicken Sie dem Kunden dann einen Bericht als Nachweis."
sidebar:
  order: 1
---

Bevor Sie eine Website übergeben, führen Sie Ihre Pläne darauf aus und schicken Sie dem Kunden den Bericht: was getestet wurde, wo, in welchen Browsern und auf welchen Geräten und wie es ausgegangen ist.

## 1. Die richtige Website angeben

Legen Sie in den **Projekteinstellungen** die **Adresse der Website** auf die Website fest, die der Kunde prüfen wird, zum Beispiel die Testversion vor der Veröffentlichung. Der Bericht zeigt diese Adresse, damit der Kunde weiß, welche Website getestet wurde.

## 2. Prüfen, dass Ihre Pläne etwas prüfen

Ein Plan beweist nur dann etwas, wenn er **Prüfungen** enthält: „die Bestätigungsmeldung wird angezeigt“, „die Summe beträgt 41 €“. Ohne sie beweist er nur, dass die Klicks funktioniert haben. Siehe [Prüfungen](/allgreen/de/write/checks/).

## 3. Alle Pläne ausführen, mit einem Screenshot bei jedem Schritt

Öffnen Sie auf der Seite **Pläne** das Menü neben **Alle ausführen** und wählen Sie **Für einen Bericht zum Versenden: ein Screenshot bei jedem Schritt**. Jeder Plan läuft in jedem Browser und auf jedem Gerät, etwas langsamer, und Sie erhalten einen Bericht für alle.

![Das Menü neben Alle ausführen: ein Screenshot bei jedem Schritt oder jeden Plan filmen](../../../../assets/screens/de/run-all-menu.png)

Um vor dem Versenden mit dem Auge zu prüfen, dass die Seiten richtig erscheinen und sich richtig bewegen (Animationen, Hover-Effekte), können Sie auch mit **Jeden Plan filmen, gespielt wie von einer Person** aus demselben Menü ausführen. Man sieht die Videos in Allgreen: Der versandte Bericht enthält sie nicht, aber **Video herunterladen** behält eine Kopie zum Versenden. Siehe [Jeden Plan filmen](/allgreen/de/run/running/#jeden-plan-filmen-gespielt-wie-von-einer-person).

## 4. Den Bericht schicken

Wählen Sie auf der Seite des Durchlaufs **Bericht exportieren**, dann **PDF**. Setzen Sie ein Häkchen bei **Nur fehlgeschlagene Pläne im Detail** für einen kurzen Bericht. Siehe [Einen Bericht teilen](/allgreen/de/run/share-a-report/).

## Was der Bericht beweist und was nicht

- **Er beweist**, dass jeder Plan erfolgreich war oder wie er fehlgeschlagen ist, auf dieser Adresse, an diesem Tag, in Chromium, Firefox und WebKit.
- **Telefone werden emuliert**, und WebKit ist nicht das echte Safari. Schreiben Sie „auf dem Bildschirm eines iPhone 15 geprüft“, nicht „auf dem iPhone validiert“. Siehe [Browser und Geräte](/allgreen/de/run/running/#browser-und-geräte).
- **Bildschirmfotos zeigen, was die Seite zeigte.** Ein Passwort in einem Passwortfeld ist verborgen, aber ein Geheimwert, der in ein gewöhnliches Feld getippt wurde, ist lesbar. Siehe [Geheimwerte](/allgreen/de/security/secrets/).

## Nach einer Korrektur

Um eine Korrektur zu prüfen, wählen Sie im Bericht **Fehlgeschlagene Pläne erneut ausführen**. Für den Kunden führen Sie alle Pläne erneut aus wie in Schritt 3 und exportieren dann: Ein Bericht enthält nur die Pläne seines Durchlaufs.
