---
title: Partager un rapport
description: Enregistrez le rapport d’une exécution en PDF ou en page web, pour l’envoyer à un client ou à un collègue.
sidebar:
  order: 4
---

Une exécution terminée peut devenir un document à envoyer par e-mail : un PDF à imprimer ou à lire, ou une page web qui s’ouvre dans n’importe quel navigateur. Cela marche aussi pour une exécution en échec.

## Obtenir le rapport

1. Ouvrez l’exécution dans la page **Exécutions**.
2. Cliquez sur **Exporter le rapport**.
3. Choisissez le **Format** : **PDF** (pour imprimer ou envoyer par e-mail) ou **Page web** (un seul fichier qui s’ouvre dans n’importe quel navigateur).
4. Dans l’app de bureau, cliquez sur **Choisir un dossier…** pour choisir où l’enregistrer, puis sur **Exporter**. Dans un navigateur, cliquez sur **Télécharger** : le fichier arrive dans les téléchargements de votre navigateur.

Cochez **Détailler uniquement les échecs** pour un rapport plus court : chaque plan reste dans le récapitulatif avec son résultat, et seuls les plans en échec sont montrés étape par étape.

Dans l’application de bureau, **Afficher dans son dossier** ouvre ensuite le dossier qui contient votre fichier.

:::note
Un PDF demande Chromium. S’il n’est pas encore installé, installez-le depuis la page **Navigateurs**. D’ici là, exportez en page web.
:::

## Ajouter une capture à chaque étape

Pour un rapport à envoyer, lancez les plans avec une capture à chaque étape. Dans la page **Plans**, ouvrez le menu à côté de **Lancer tout** et choisissez **Pour un rapport à envoyer : une capture à chaque étape**. Pour un seul plan, utilisez **Lancer autrement…** dans l’éditeur de plan. C’est un peu plus lent, car une capture est prise après chaque étape.

En ligne de commande, ajoutez `--every-step` à `allgreen run`. Une IA peut demander la même chose.

## Ce que contient le rapport

- Le titre **Rapport de tests** avec le nom du projet, la date de l’exécution et sa durée.
- L’adresse du site testé.
- Le verdict d’abord : tout a-t-il réussi ?
- Les navigateurs et appareils, les totaux et un sommaire.
- Chaque plan sur sa propre page, avec chaque étape et son résultat sur chaque navigateur et appareil (4 au plus par tableau, puis un autre tableau).
- Pour un échec, ce qui s’est passé en langage clair, avec la capture.
- Les captures prises à chaque étape, en petit, côte à côte.

Les secrets n’y sont jamais écrits. Une capture montre pourtant ce que la page affichait : un secret saisi dans un champ ordinaire (pas un champ de mot de passe) peut s’y lire. Pour une livraison à un client, voir [Recette pour un client](/allgreen/fr/teams/client-acceptance/).

:::note
Une exécution faite avec une ancienne version d’Allgreen peut aussi être exportée, mais sans le détail de chaque étape. Le rapport le dit.
:::

## En ligne de commande et par une IA

- `allgreen report` écrit le rapport de la dernière exécution terminée dans le dossier courant. Ajoutez `--pdf` pour un PDF, `--failures-only` pour ne détailler que les plans en échec. Voir la [référence de la ligne de commande](/allgreen/fr/reference/cli/#allgreen-report).
- Une IA connectée à Allgreen peut utiliser `export_report`. Voir [les outils de l’IA](/allgreen/fr/ai/tools/#export_report).
