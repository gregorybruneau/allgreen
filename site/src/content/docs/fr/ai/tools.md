---
title: Les outils de l’IA
description: Chaque outil qu’Allgreen donne à une app d’IA, ce qu’il fait et ce dont il a besoin.
sidebar:
  order: 5
---

Une IA connectée à Allgreen travaille avec des **outils** : chacun fait une seule chose. Cette page les liste tous, pour que vous sachiez exactement ce que l’IA peut faire et ne pas faire.

L’application de bureau donne 13 outils ; la ligne de commande (`allgreen mcp`) en donne 9.

:::note
Aucun outil ne supprime un plan ou un projet, ne modifie les réglages du projet, ne lit ou ne définit la valeur d’un secret, ni n’installe de navigateurs. Pour cela, l’IA vous le demande.
:::

| Outil | Application de bureau | Ligne de commande |
| --- | --- | --- |
| [`list_projects`](#list_projects) | Oui | Oui |
| [`create_project`](#create_project) | Oui | Non |
| [`add_project`](#add_project) | Oui | Non |
| [`list_plans`](#list_plans) | Oui | Oui |
| [`read_plan`](#read_plan) | Oui | Oui |
| [`save_plan`](#save_plan) | Oui | Oui |
| [`run_plans`](#run_plans) | Oui | Oui |
| [`stop_run`](#stop_run) | Oui | Non |
| [`get_run`](#get_run) | Oui | Oui |
| [`list_runs`](#list_runs) | Oui | Oui |
| [`get_image`](#get_image) | Oui | Oui |
| [`export_report`](#export_report) | Oui | Oui |
| [`show_in_app`](#show_in_app) | Oui | Non |

## Choisir le projet

Chaque outil qui travaille sur un projet accepte un **projet** facultatif : le dossier du projet, tel que `list_projects` le donne. L’IA peut l’omettre quand il n’y a qu’un seul projet. Un dossier qui ne fait pas partie des projets autorisés est refusé, et le refus ne répète pas le chemin du dossier.

## Projets

### `list_projects`

Liste les projets que l’IA peut utiliser : le dossier de chacun (à partir de `~`, votre dossier personnel, s’il s’y trouve), son nom et l’adresse de son site. Dans l’application de bureau, il indique aussi quel projet la fenêtre affiche en ce moment.

- **Besoin :** rien. En ligne de commande, il peut recevoir un **projet** pour ne lister que celui-là.

### `create_project`

*Application de bureau uniquement.* Crée un projet Allgreen dans un dossier, avec un premier plan d’exemple, et l’ajoute à la liste de l’application. Le dossier est créé s’il n’existe pas ; l’outil est refusé si le dossier contient déjà un projet. La fenêtre reste où elle est. Un dossier hors de votre dossier personnel, ou dans un dossier caché (dont le nom commence par un point, comme `.ssh`), est refusé avec `outsideHome` : l’IA doit alors vous demander d’ouvrir ce dossier dans l’application.

- **Besoin :** le dossier du **projet** (un chemin complet, ou qui commence par `~` ; seulement dans votre dossier personnel, hors des dossiers cachés), le **nom** du projet et l’**adresse du site** à tester (par exemple `https://example.com`).
- **Facultatif :** la **langue** du plan d’exemple.

### `add_project`

*Application de bureau uniquement.* Ajoute à la liste de l’application un dossier qui contient déjà un projet Allgreen. Comme pour `create_project`, un dossier hors de votre dossier personnel ou dans un dossier caché est refusé avec `outsideHome`.

- **Besoin :** le dossier du **projet** (un chemin complet, ou qui commence par `~` ; seulement dans votre dossier personnel, hors des dossiers cachés).

## Plans

### `list_plans`

Décrit un projet : l’adresse de son site, ses navigateurs, ses appareils et son plan de connexion ; ses plans (nom de fichier, nom, nombre d’étapes, et pourquoi un fichier de plan n’est pas valide, s’il y en a un) ; et ses secrets : chaque nom, et si une valeur est définie. La valeur des secrets n’est jamais montrée.

- **Besoin :** rien d’autre que le projet.

### `read_plan`

Lit un plan : ses étapes, un repère de version, et chaque étape sous forme de phrase en anglais.

- **Besoin :** le **slug** du plan (son nom de fichier, donné par `list_plans`).

### `save_plan`

Crée un plan, ou en remplace un par une nouvelle version.

- **Pour créer un plan :** l’IA donne un nouveau **slug** et le **plan**. C’est refusé si un plan a déjà ce slug.
- **Pour modifier un plan :** l’IA donne aussi la **version** qu’elle a lue. C’est refusé si le plan a changé depuis, par exemple parce que vous l’avez modifié entre-temps. L’IA relit alors le plan et refait sa modification : vos modifications ne sont jamais perdues.

Le plan est vérifié comme un plan que vous écrivez dans l’éditeur. Un secret s’écrit `{{NAME}}` dans une étape, jamais en clair. Dans l’application de bureau, la fenêtre qui affiche le projet se recharge.

## Exécutions

### `run_plans`

Lance une exécution en arrière-plan et répond aussitôt avec l’identifiant de l’exécution. L’IA la suit ensuite avec `get_run`.

- **Facultatif :** les **plans** à lancer, par slug. Sans cela, tous les plans sont lancés. Le plan de connexion du projet est toujours lancé aussi.
- **Facultatif :** **everyStep**, pour prendre une capture après chaque étape, pour un rapport à envoyer. Plus lent.
- **Facultatif :** **film**, avec **pointer** à vrai ou faux, pour filmer chaque plan joué comme par une personne (défilement doux, souris qui se déplace, frappe lettre par lettre, une pause après chaque étape), réussi ou non. Plus lent. Pas avec **everyStep**.
- **Facultatif :** **har**, pour garder le réseau de chaque plan dans un fichier `.har`, plans réussis compris (un plan échoué le garde toujours), pour comparer. Fonctionne avec **film** et **everyStep**.

Chaque plan s’exécute sur chaque navigateur et appareil du projet. Une seule exécution à la fois par projet : tant qu’une exécution est en cours, une nouvelle est refusée. Une exécution ne démarre pas quand un secret n’a pas de valeur, qu’un navigateur manque ou qu’un fichier à envoyer manque ; l’IA est alors informée de ce qu’elle doit vous demander, par exemple de définir le secret dans la page **Secrets**.

### `stop_run`

*Application de bureau uniquement.* Arrête une exécution en cours. Elle se termine comme interrompue.

- **Besoin :** l’**identifiant de l’exécution**.

### `get_run`

Donne l’état d’une exécution : toujours en cours (avec les secondes écoulées depuis son lancement), n’a pas pu démarrer (et pourquoi), interrompue ou terminée. Une fois terminée : le résumé, et pour chaque plan sur chaque navigateur et appareil, son résultat, ses captures et, s’il a échoué, l’étape en échec et pourquoi. L’emplacement de la capture, de la vidéo et de la trace de l’échec est aussi donné. Un résultat en échec donne aussi l’emplacement de son fichier réseau (chaque résultat, avec **har**) : l’IA ne le lit jamais, il est pour vous, à joindre à un ticket.

- **Besoin :** l’**identifiant de l’exécution**.

### `list_runs`

Liste les 20 exécutions les plus récentes, la plus récente en premier : leur identifiant, leur heure de lancement, leur état et leur résumé.

- **Besoin :** rien d’autre que le projet.

### `get_image`

Donne à l’IA une capture d’une exécution terminée, sous forme d’image qu’elle peut regarder : une capture prise par une étape « Prendre une capture d’écran » ou après chaque étape, ou la capture d’un échec.

- **Besoin :** l’**identifiant de l’exécution** et le **chemin** de la capture, tel que `get_run` l’a donné.

Seules les captures citées par le rapport peuvent être lues. Les vidéos et les traces ne sont pas données à l’IA : elle vous dit où elles se trouvent, pour que vous les ouvriez.

### `export_report`

Écrit le rapport d’une exécution terminée, en page web ou en PDF, et donne son chemin. Le rapport est écrit dans le dossier de l’exécution, et son contenu n’est pas donné à l’IA : c’est vous qui ouvrez le fichier.

- **Nécessite :** l’**identifiant de l’exécution** et le **format** : `html` ou `pdf`. Un PDF demande que Chromium soit installé.
- **Facultatif :** **failuresOnly**, pour ne montrer étape par étape que les plans en échec. Les autres restent dans le récapitulatif, avec leur résultat.

Les secrets n’apparaissent jamais dans le rapport. Voir [Partager un rapport](/allgreen/fr/run/share-a-report/).

## La fenêtre de l’application

### `show_in_app`

*Application de bureau uniquement.* Vous montre un projet dans la fenêtre d’Allgreen et fait passer la fenêtre au premier plan : les plans du projet, un plan, ou le rapport d’une exécution.

- **Facultatif :** le slug d’un **plan**, ou l’**identifiant d’une exécution** (pas les deux). Sans l’un ni l’autre, il affiche les plans du projet.

Il répond une fois que la fenêtre a réagi. Si vous êtes sur une page qui a des modifications non enregistrées ou une exécution en cours, la fenêtre reste où elle est, et l’IA est invitée à vous dire plutôt où trouver la page.
