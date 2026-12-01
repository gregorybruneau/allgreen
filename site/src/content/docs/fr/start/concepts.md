---
title: Ce qu’est Allgreen
description: "Les quelques mots d’Allgreen (projet, plan, étape, vérification, exécution, rapport, secret, plan de connexion) et ce que chacun est dans Playwright."
sidebar:
  order: 1
---

Allgreen est une interface graphique pour Playwright : une application pour tester votre site web sans écrire de code. Vous décrivez ce que fait un visiteur, en langage clair ; Allgreen le fait dans de vrais navigateurs et vous dit, en langage clair, ce qui a marché et ce qui n’a pas marché.

Sous le capot, tout ce que vous créez est un test [Playwright](https://playwright.dev/) standard. Vous n’avez pas besoin de connaître Playwright pour utiliser Allgreen, mais si un développeur de votre équipe le connaît, cette page vous donne les deux vocabulaires.

## Les mots, d’un coup d’œil

- **Projet** : votre site web, son adresse, et les navigateurs et appareils sur lesquels le tester.
  - **Plan** : un parcours sur le site, comme « Acheter un mug » ou « Se connecter ».
    - **Étape** : une chose que fait un visiteur, comme Cliquer sur le bouton « Ajouter au panier ».
    - **Vérification** : une chose qui doit être vraie, comme Vérifier que « 1 article » est visible.
  - **Plan de connexion** : le plan qui se connecte, exécuté avant les autres.
  - **Secrets** : les mots de passe et autres valeurs gardés à part des plans.
- **Exécution** : chaque plan, sur chaque navigateur et appareil du projet.
  - **Rapport** : le résultat d’une exécution, une ligne par plan, une colonne par navigateur et appareil.

## Projet

Un **projet** est le site web que vous testez : son **Adresse du site**, les navigateurs (Chromium, Firefox, WebKit) et les appareils (un ordinateur, des téléphones, des tablettes) sur lesquels vous le testez, et quelques réglages d’exécution. Il vit dans un dossier `allgreen`, avec vos plans, pour que vous puissiez le copier, le partager ou le garder dans git.

Dans Playwright, le projet est le fichier de [configuration](https://playwright.dev/docs/test-configuration), `playwright.config.ts`.

Voir [Votre premier projet](/allgreen/fr/start/first-project/) et [Réglages du projet](/allgreen/fr/reference/project-settings/).

## Plan

Un **plan** est un parcours sur votre site, du début à la fin : aller à la boutique, ajouter un mug au panier, vérifier que le panier indique « 1 article ». Chaque plan est un fichier dans `allgreen/plans/`.

Dans Playwright, un plan est un **test** : un `test(…)` dans un fichier de test.

Voir [Votre premier plan](/allgreen/fr/start/first-plan/).

## Étape

Une **étape** est une chose que fait un visiteur : aller à une page, cliquer sur un bouton, remplir un champ, choisir dans une liste. Vous la choisissez dans des menus, et Allgreen l’affiche sous forme de phrase. La plupart des étapes agissent sur un **élément** de la page, que vous décrivez comme vous le feriez à un collègue : « le bouton **Se connecter** ».

Dans Playwright, chaque étape est un [`test.step`](https://playwright.dev/docs/api/class-test#test-step), nommé par sa phrase, et un élément est désigné par une [méthode de recherche](https://playwright.dev/docs/locators).

Voir [Écrire des étapes](/allgreen/fr/write/steps/) et [Trouver le bon élément](/allgreen/fr/write/elements/).

## Vérification

Une **vérification** est une étape qui réussit ou échoue : « le message de confirmation est affiché », « l’adresse se termine par /merci », « la page a la même apparence que la dernière fois ». Ce sont les vérifications qui rendent un plan utile : sans elles, un plan prouve seulement que les clics ont marché.

Dans Playwright, une vérification est une [assertion](https://playwright.dev/docs/test-assertions) `expect`, comme [`toBeVisible`](https://playwright.dev/docs/api/class-locatorassertions#locator-assertions-to-be-visible).

Voir [Vérifications](/allgreen/fr/write/checks/) et [Vérifications d’apparence](/allgreen/fr/write/looks/).

## Exécution

Une **exécution** joue vos plans dans de vrais navigateurs, sur votre ordinateur, sur **chaque navigateur avec chaque appareil** du projet. Trois navigateurs et deux appareils font six résultats par plan.

Dans Playwright, une exécution est [`playwright test`](https://playwright.dev/docs/test-cli), avec un [projet](https://playwright.dev/docs/test-projects#configure-projects-for-multiple-browsers) par paire navigateur et appareil. Les téléphones et tablettes sont les [appareils émulés](https://playwright.dev/docs/emulation#devices) de Playwright.

Voir [Lancer vos plans](/allgreen/fr/run/running/).

## Rapport

Le **rapport** affiche le résultat d’une exécution en langage clair : une ligne par plan, une colonne par navigateur et appareil, et **Réussi** ou **Échec** dans chaque case. Une case en échec nomme l’étape en échec, dit pourquoi en une phrase, et montre une capture, une vidéo et la trace.

En termes Playwright, le rapport est construit à partir des résultats des tests, avec la [capture](https://playwright.dev/docs/screenshots), la [vidéo](https://playwright.dev/docs/videos) et la [trace](https://playwright.dev/docs/trace-viewer) que Playwright garde pour un test en échec.

Voir [Lancer et lire le rapport](/allgreen/fr/start/run-and-report/) et [Comprendre un échec](/allgreen/fr/run/understand-a-failure/).

## Secret

Un **secret** est une valeur qu’un plan utilise mais qui ne doit pas y être écrite : un mot de passe, un numéro de carte pour un paiement de test. Les plans l’utilisent par son nom (par exemple `PASSWORD`) ; sa valeur reste sur votre ordinateur, et n’est jamais affichée ni exportée.

Dans Playwright, un secret est une variable d’environnement (`ALLGREEN_PASSWORD`) lue par le test.

Voir [Secrets et connexion](/allgreen/fr/write/sign-in-and-secrets/).

## Plan de connexion

Le **plan de connexion** est le plan qui se connecte. Il s’exécute en premier, et chaque autre plan démarre connecté avec la session qu’il a ouverte : vous n’écrivez les étapes de connexion qu’une fois.

Dans Playwright, c’est un projet de préparation dont les autres [dépendent](https://playwright.dev/docs/test-projects#dependencies), qui enregistre sa session avec [`storageState`](https://playwright.dev/docs/api/class-testoptions#test-options-storage-state) : le modèle d’[authentification](https://playwright.dev/docs/auth) de Playwright.

Voir [Le plan de connexion](/allgreen/fr/write/sign-in-and-secrets/#le-plan-de-connexion).

## Ensuite

[Installez Allgreen](/allgreen/fr/start/install/).
