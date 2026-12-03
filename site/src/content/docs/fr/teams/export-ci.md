---
title: Exporter pour l’intégration continue
description: Transformer vos plans en un projet Playwright standard qu’un développeur peut lancer à chaque changement du site.
sidebar:
  order: 1
---

Votre équipe peut vouloir que vos plans se lancent tout seuls à chaque changement du site, sur un serveur, dans le cadre de l’« intégration continue » (CI). Allgreen ne tourne pas lui-même là-bas. À la place, il **exporte** vos plans sous forme de projet Playwright standard, que tout développeur et tout service de CI sait lancer.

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

En CI, il définit les variables `ALLGREEN_…` comme secrets du service, et ajoute ces commandes au pipeline.

:::note
Les vérifications « a la même apparence » comparent avec des images de référence faites sur un type de système. Sur un système qui n’en a pas encore (un serveur de CI sous Linux, par exemple), le développeur les crée une fois avec `npx playwright test --update-snapshots`, puis les garde.
:::

:::caution
Playwright garde une trace quand un test échoue, et elle peut enregistrer les valeurs saisies, secrets compris. Traitez les résultats de la CI comme les secrets eux-mêmes.
:::

## Pourquoi les rapports JUnit et HTML sont laissés à l’export

Le rapport d’Allgreen est écrit pour des personnes : des mots simples, une ligne par plan, des captures. Les outils de CI veulent d’autres formats, comme des fichiers JUnit ou le rapport HTML de Playwright. Playwright les produit déjà très bien, et le projet exporté est du Playwright tout simple : le développeur choisit le format qu’il lui faut, par exemple `npx playwright test --reporter=junit`. Allgreen garde son propre rapport simple au lieu de les copier.

## Après l’export

L’export est une copie. Si vous changez un plan dans Allgreen, exportez de nouveau dans un nouveau dossier et remplacez les anciens tests. Les changements qu’un développeur fait dans les fichiers exportés ne reviennent pas dans Allgreen.

:::note[Sous le capot]
L’export est un projet Playwright Test standard : une [configuration](https://playwright.dev/docs/test-configuration) avec un [projet](https://playwright.dev/docs/test-projects) par navigateur et appareil, un test par plan, un [`test.step`](https://playwright.dev/docs/api/class-test#test-step) par étape. Le guide de Playwright sur l’[intégration continue](https://playwright.dev/docs/ci) explique comment le lancer sur un service de CI, et ses [reporters](https://playwright.dev/docs/test-reporters) donnent des résultats JUnit ou HTML.
:::
