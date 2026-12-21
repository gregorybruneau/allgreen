---
title: Ligne de commande
description: Chaque commande allgreen et chaque option.
sidebar:
  order: 3
---

Allgreen fonctionne aussi depuis un terminal, avec Node 22.18 ou plus récent. Lancez les commandes dans le dossier de votre projet, celui qui contient (ou contiendra) `allgreen/`. Chacune commence par `npx allgreen` ; ci-dessous, c’est abrégé en `allgreen`.

`allgreen --help` liste les commandes, `allgreen <command> --help` les options de l’une d’elles, et `allgreen --version` affiche la version.

## `allgreen ui`

```sh
allgreen ui [--port <n>] [--no-open]
```

Démarre l’éditeur et l’ouvre dans votre navigateur. C’est la commande par défaut : `allgreen` seul fait la même chose. Si le dossier n’a pas encore de projet, l’éditeur propose d’en créer un.

| Option | Ce qu’elle fait |
| --- | --- |
| `--port <n>` | Le port à utiliser. Sans elle, Allgreen utilise 4747, ou un autre port libre si celui-ci est pris. |
| `--no-open` | N’ouvre pas le navigateur. Ouvrez vous-même l’adresse affichée. |

L’adresse affichée contient une clé : l’éditeur ne répond qu’à cette page, sur cet ordinateur. `Ctrl-C` l’arrête.

## `allgreen demo`

```sh
allgreen demo [--no-open]
```

L’essai d’une minute. Elle copie un projet de démonstration dans un dossier temporaire, démarre une petite boutique de démonstration sur votre ordinateur, et ouvre l’éditeur dessus. Les deux adresses sont affichées. `Ctrl-C` arrête tout et supprime la copie.

| Option | Ce qu’elle fait |
| --- | --- |
| `--no-open` | N’ouvre pas le navigateur. |

## `allgreen init`

```sh
allgreen init [--name <name>] [--url <url>]
```

Crée `allgreen/` dans le dossier courant, avec les réglages du projet, un plan d’exemple qui vérifie que la page d’accueil affiche un titre, et un fichier de secrets vide. Elle refuse si le dossier a déjà un projet.

| Option | Ce qu’elle fait | Par défaut |
| --- | --- | --- |
| `--name <name>` | Le nom du projet. | Le nom du dossier |
| `--url <url>` | L’adresse du site. | `http://localhost:3000` |

## `allgreen run`

```sh
allgreen run [plans...] [--every-step | --film [--no-pointer]] [--har] [--lang <language>]
```

Lance tous les plans, ou seulement ceux que vous nommez, sur chaque navigateur et appareil du projet, puis affiche un résumé. Nommez les plans par leur nom de fichier sans `.json`, par exemple `allgreen run checkout add-to-cart`. Le plan de connexion est toujours lancé aussi, en premier.

Pendant l’exécution, chaque étape et chaque résultat s’affichent au fur et à mesure, sur la sortie d’erreur : le résumé reste seul sur la sortie standard.

| Option | Ce qu’elle fait | Par défaut |
| --- | --- | --- |
| `--lang <language>` | La langue des phrases des étapes et des messages d’échec : `en`, `fr`, `de`, `es` ou `it`. | `en` |
| `--every-step` | Prend une capture après chaque étape, gardée dans l’exécution et son rapport. Plus lent. | Désactivé |
| `--film` | Filme chaque plan sur chaque navigateur et appareil, joué comme par une personne (défilement doux, souris qui se déplace, frappe lettre par lettre, une pause après chaque étape). Les vidéos sont dans l’exécution et son rapport dans l’app. Plus lent. Pas avec `--every-step`. | Désactivé |
| `--no-pointer` | Avec `--film` : aucun pointeur dessiné sur les vidéos. | Pointeur montré |
| `--har` | Garde le réseau de chaque plan dans un fichier `.har`, plans réussis compris : un plan échoué le garde toujours. Il peut contenir ce qui a été tapé, mots de passe compris. Fonctionne avec `--every-step` et `--film`. | Plans échoués seulement |

Codes de sortie :

| Code de sortie | Signification |
| --- | --- |
| `0` | Chaque plan a réussi. |
| `1` | Un plan a échoué, ou n’a pas pu être lancé (par exemple après une connexion en échec). |
| `2` | Un problème avec le projet, un secret ou les navigateurs : rien n’a pu être lancé. |

Chaque exécution est gardée dans `.allgreen/runs/` dans le dossier de votre projet, avec ses captures et ses vidéos. Supprimez les anciens dossiers d’exécution pour libérer de la place.

## `allgreen report`

```sh
allgreen report [run-id] [--pdf] [--out <dir>] [--failures-only] [--lang <language>]
```

Écrit le rapport d’une exécution en page web, ou en PDF avec `--pdf`, et affiche le chemin du fichier. Sans identifiant d’exécution, il prend la dernière exécution terminée. Voir [Partager un rapport](/allgreen/fr/run/share-a-report/).

| Option | Ce qu’elle fait | Par défaut |
| --- | --- | --- |
| `--pdf` | Écrit un PDF au lieu d’une page web. Il faut Chromium : voir `allgreen install-browsers`. | Une page web |
| `--out <dir>` | Le dossier où écrire le rapport. | Le dossier courant |
| `--failures-only` | Ne montre étape par étape que les plans en échec. Les autres restent dans le récapitulatif, avec leur résultat. | Tous les plans |
| `--lang <language>` | La langue du rapport : `en`, `fr`, `de`, `es` ou `it`. | `en` |

Pour un rapport avec une capture à chaque étape, lancez d’abord les plans avec `--every-step`.

## `allgreen export`

```sh
allgreen export <outDir> [plans...] [--lang <language>]
```

Écrit les plans sous forme de projet Playwright standard dans le dossier `<outDir>`, qui doit être nouveau ou vide. Sans noms de plans, chaque plan est exporté ; le plan de connexion l’est toujours. Voir [Exporter pour l’intégration continue](/allgreen/fr/teams/export-ci/).

| Option | Ce qu’elle fait | Par défaut |
| --- | --- | --- |
| `--lang <language>` | La langue des noms des étapes dans les tests : `en`, `fr`, `de`, `es` ou `it`. | `en` |

## `allgreen install-browsers`

```sh
allgreen install-browsers
```

Télécharge Chromium, Firefox et WebKit pour Allgreen, ainsi que le programme ffmpeg qui enregistre les vidéos (des essais en échec, et de chaque plan d’une exécution filmée). Lancez-la une fois avant votre première exécution.

Sous Linux, elle n’installe pas les bibliothèques système dont les navigateurs ont besoin. Lancez `npx playwright install-deps` pour cela (il peut vous demander votre mot de passe administrateur).

L’application de bureau le fait pour vous, sur son écran **Navigateurs**.

## `allgreen mcp`

```sh
allgreen mcp [--project <dir>]...
allgreen mcp --app --data-dir <dir>
```

Permet à une app d’IA d’utiliser Allgreen par MCP. Vous ne la lancez pas vous-même : c’est votre app d’IA qui la démarre. Voir [Connecter une IA](/allgreen/fr/ai/overview/).

| Option | Ce qu’elle fait |
| --- | --- |
| `--project <dir>` | Un dossier de projet que l’IA peut utiliser. Répétez-la pour en donner plusieurs. Sans elle, le seul projet est le dossier courant. |
| `--app` | Travaille plutôt sur les projets de l’application de bureau ouverte. Demande `--data-dir`, et pas de `--project`. |
| `--data-dir <dir>` | Le dossier de données de l’application de bureau. La page **Connecter une IA** de l’application donne la commande complète, avec ce dossier déjà rempli. |

## Commande cachée

`allgreen app` est la façon dont l’application de bureau démarre Allgreen à l’intérieur d’elle-même. Elle n’est pas faite pour être lancée à la main.
