---
title: Recette pour un client
description: Vérifier un site avant de le livrer, puis envoyer un rapport au client comme preuve.
sidebar:
  order: 1
---

Avant de livrer un site, lancez vos plans dessus et envoyez le rapport au client : ce qui a été testé, où, sur quels navigateurs et appareils, et comment cela s’est passé.

## 1. Choisissez le bon site

Dans **Réglages du projet**, réglez l’**Adresse du site** sur le site que le client va vérifier, par exemple le site de préproduction. Le rapport affiche cette adresse : le client sait quel site a été testé.

## 2. Vérifiez que vos plans vérifient

Un plan ne prouve quelque chose qu’avec des **vérifications** : « le message de confirmation est affiché », « le total est de 41 € ». Sans elles, il prouve seulement que les clics ont fonctionné. Voir [Vérifications](/allgreen/fr/write/checks/).

## 3. Lancez tous les plans, avec une capture à chaque étape

Dans la page **Plans**, ouvrez le menu à côté de **Lancer tout** et choisissez **Pour un rapport à envoyer : une capture à chaque étape**. Chaque plan est lancé sur chaque navigateur et appareil, un peu plus lentement, et vous obtenez un seul rapport pour tous.

![Le menu à côté de Lancer tout : une capture à chaque étape, ou filmer chaque plan](../../../../assets/screens/fr/run-all-menu.png)

Pour vérifier à l’œil, avant d’envoyer, que les pages s’affichent et bougent comme il faut (animations, effets au survol), vous pouvez aussi lancer avec **Filmer chaque plan, joué comme par une personne** depuis le même menu. Les vidéos se regardent dans Allgreen : le rapport envoyé ne les contient pas, mais **Télécharger la vidéo** en garde une copie à envoyer. Voir [Filmer chaque plan](/allgreen/fr/run/running/#filmer-chaque-plan-joué-comme-par-une-personne).

## 4. Envoyez le rapport

Dans la page de l’exécution, choisissez **Exporter le rapport**, puis **PDF**. Cochez **Détailler uniquement les échecs** pour un rapport court. Voir [Partager un rapport](/allgreen/fr/run/share-a-report/).

## Ce que le rapport prouve, et ce qu’il ne prouve pas

- **Il prouve** que chaque plan a réussi, ou comment il a échoué, à cette adresse, ce jour-là, dans Chromium, Firefox et WebKit.
- **Les téléphones sont émulés**, et WebKit n’est pas le vrai Safari. Écrivez « vérifié sur un écran d’iPhone 15 », pas « validé sur iPhone ». Voir [Navigateurs et appareils](/allgreen/fr/run/running/#navigateurs-et-appareils).
- **Les captures montrent ce que la page affichait.** Un mot de passe saisi dans un champ de mot de passe est masqué, mais un secret saisi dans un champ ordinaire peut se lire. Voir [Comment les secrets sont gardés](/allgreen/fr/security/secrets/).

## Après une correction

Pour vérifier une correction, choisissez **Relancer les plans en échec** dans le rapport. Pour le client, relancez tous les plans comme à l’étape 3, puis exportez : un rapport ne contient que les plans de son exécution.
