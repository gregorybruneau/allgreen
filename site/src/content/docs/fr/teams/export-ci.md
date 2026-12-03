---
title: Exporter pour l’intégration continue
description: Transformer vos plans en un projet Playwright standard qu’un développeur peut lancer à chaque changement du site.
sidebar:
  order: 3
---

Pour lancer vos plans sur un serveur à chaque changement du site (intégration continue, CI), **exportez**-les sous forme de projet Playwright standard. Tout développeur et tout service de CI sait le lancer. Pour lancer plutôt les plans eux-mêmes en CI, voir [Pour les développeurs](/allgreen/fr/teams/for-developers/#comment-une-équipe-sen-sert).

## Exporter vos plans

Sur la page **Plans**, choisissez **Exporter vers Playwright**. Dans un navigateur, cliquez sur **Télécharger** : le zip, au nom de votre projet (`demo-shop-playwright.zip`), arrive dans les téléchargements de votre navigateur. Dans l’app de bureau, cliquez sur **Choisir un dossier…**, puis sur **Exporter** : Allgreen y enregistre le zip, jamais par-dessus un autre fichier, et **Afficher dans son dossier** l’ouvre.

Vous pouvez aussi exporter en ligne de commande. Dans le dossier de votre projet (celui qui contient `allgreen/`), lancez :

```sh
npx allgreen export playwright-tests
```

Cela écrit chaque plan dans un nouveau dossier appelé `playwright-tests`. Le dossier doit être nouveau ou vide.

Pour n’exporter que certains plans, nommez-les (le nom de fichier du plan, sans `.json`) :

```sh
npx allgreen export playwright-tests checkout add-to-cart
```

Le plan de connexion est toujours exporté aussi. Les noms des étapes dans les tests sont en anglais ; ajoutez `--lang fr` (ou `de`, `es`, `it`) pour une autre langue. Voir la [référence de la ligne de commande](/allgreen/fr/reference/cli/#allgreen-export).

## Ce que contient l’export

| Fichier ou dossier | Ce que c’est |
| --- | --- |
| `playwright.config.ts` | Les réglages du projet : adresse du site, navigateurs et appareils, nouvelles tentatives, patience, arrêt après des échecs, mot de passe du site. |
| `tests/` | Un fichier de test par plan, chaque étape nommée par sa phrase. Les bannières à fermer et les erreurs de page de **Bannières et imprévus** sont incluses. |
| `files/` | Les fichiers que vos plans envoient, s’il y en a. |
| `references/` | Les images de référence de vos vérifications « a la même apparence », s’il y en a. |
| `README.md` | Comment installer et lancer les tests, et quels secrets définir. |
| `.gitignore` | Laisse les résultats de Playwright hors de Git. |

Les **valeurs** des secrets ne sont jamais exportées. Chaque secret devient un réglage que le développeur donne en lançant les tests : le secret `PASSWORD` devient la variable d’environnement `ALLGREEN_PASSWORD`. Le `README.md` exporté les liste.

## Comment un développeur le lance

Confiez le dossier à un développeur. Il lui faut Node, puis :

```sh
npm i -D @playwright/test@1.65.1
npx playwright install
npx playwright test
```

En CI, il définit les variables `ALLGREEN_…` comme secrets du service, et ajoute ces commandes au pipeline. Pour un rapport JUnit ou HTML, il ajoute un rapporteur Playwright : `npx playwright test --reporter=junit`.

:::note
Les vérifications « a la même apparence » comparent avec des images de référence faites sur un type de système. Sur un système qui n’en a pas encore (un serveur de CI sous Linux, par exemple), le développeur les crée une fois avec `npx playwright test --update-snapshots`, puis les garde.
:::

:::caution
Playwright garde une trace quand un test échoue, et elle peut enregistrer les valeurs saisies, secrets compris. Traitez les résultats de la CI comme les secrets eux-mêmes.
:::

## Après l’export

L’export est une copie. Si vous changez un plan dans Allgreen, exportez de nouveau dans un nouveau dossier et remplacez les anciens tests. Les changements qu’un développeur fait dans les fichiers exportés ne reviennent pas dans Allgreen.

:::note[Sous le capot]
L’export est un projet Playwright Test standard : une [configuration](https://playwright.dev/docs/test-configuration) avec un [projet](https://playwright.dev/docs/test-projects) par navigateur et appareil, un test par plan, un [`test.step`](https://playwright.dev/docs/api/class-test#test-step) par étape. Le guide de Playwright sur l’[intégration continue](https://playwright.dev/docs/ci) explique comment le lancer sur un service de CI, et ses [reporters](https://playwright.dev/docs/test-reporters) donnent des résultats JUnit ou HTML.
:::
