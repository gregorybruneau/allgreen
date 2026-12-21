---
title: Ce qu’est Allgreen
description: "Les quelques mots d’Allgreen : projet, plan, étape, vérification, exécution, rapport, secret, plan de connexion."
sidebar:
  order: 1
---

Allgreen est une interface graphique pour Playwright : une application pour tester votre site web sans écrire de code. Vous décrivez ce que fait un visiteur ; Allgreen le fait dans de vrais navigateurs et vous dit ce qui a fonctionné.

Sous le capot, tout ce que vous créez est un test [Playwright](https://playwright.dev/) standard. Vous n’avez pas besoin de connaître Playwright. Pour un développeur, [Pour les développeurs](/allgreen/fr/teams/for-developers/) donne le mot Playwright de chacun de ces termes.

## Les mots, d’un coup d’œil

- **[Projet](/allgreen/fr/start/first-project/)** : votre site web, son adresse, et les navigateurs et appareils sur lesquels le tester. Il vit dans un dossier `allgreen` avec vos plans.
  - **[Plan](/allgreen/fr/start/first-plan/)** : un parcours sur le site, comme « Acheter un mug » ou « Se connecter ». Un fichier par plan.
    - **[Étape](/allgreen/fr/write/steps/)** : une chose que fait un visiteur, comme Cliquer sur le bouton « Ajouter au panier ». Elle agit sur un [élément](/allgreen/fr/write/elements/) de la page, nommé comme vous le feriez pour un collègue.
    - **[Vérification](/allgreen/fr/write/checks/)** : une chose qui doit être vraie, comme Vérifier que « 1 article » est visible. Sans vérifications, un plan prouve seulement que les clics ont fonctionné.
  - **[Plan de connexion](/allgreen/fr/write/sign-in-and-secrets/#le-plan-de-connexion)** : le plan qui se connecte. Il s’exécute en premier, et les autres démarrent connectés.
  - **[Secrets](/allgreen/fr/write/sign-in-and-secrets/)** : les mots de passe et autres valeurs que les plans utilisent par leur nom. Leur valeur reste sur votre ordinateur.
- **[Exécution](/allgreen/fr/run/running/)** : chaque plan, sur chaque navigateur et appareil du projet, dans de vrais navigateurs sur votre ordinateur.
  - **[Rapport](/allgreen/fr/start/run-and-report/)** : le résultat d’une exécution, une ligne par plan, une colonne par navigateur et appareil, chaque échec expliqué en une phrase.

## Ensuite

[Installez Allgreen](/allgreen/fr/start/install/).
