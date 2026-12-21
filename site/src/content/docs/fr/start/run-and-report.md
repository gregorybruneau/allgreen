---
title: Lancer et lire le rapport
description: Lancez un plan ou tous, puis lisez les résultats et comprenez un échec.
sidebar:
  order: 5
---

Quand vous lancez un plan, Allgreen ouvre de vrais navigateurs sur votre ordinateur et fait chaque étape, sur chaque navigateur et appareil du projet. Puis il affiche un rapport en langage clair.

## Lancer vos plans

- **Un plan** : dans l’éditeur, choisissez **Lancer ce plan**. Ou, sur la page **Plans**, utilisez le bouton de lancement sur la ligne du plan.
- **Tous les plans** : sur la page **Plans**, choisissez **Lancer tout**.

Le rapport s’ouvre tout de suite et se met à jour tout seul pendant que les plans tournent. Pour arrêter avant la fin, choisissez **Arrêter l’exécution**.

:::note
Si le projet a un plan de connexion, il s’exécute toujours en premier, pour que les autres plans démarrent connectés.
:::

Pour regarder un plan dans une fenêtre de navigateur, le répéter, prendre une capture à chaque étape, ou filmer chaque plan joué comme par une personne, voir [Options de lancement](/allgreen/fr/run/running/#options-de-lancement).

## Les résultats

![Un rapport tout vert](../../../../assets/screens/fr/report-pass.png)

En haut, le rapport résume :

- **Tout est vert** : chaque plan a réussi sur chaque navigateur et appareil.
- Sinon, combien de plans sont en échec, ou n’ont pas été lancés.

En dessous, la grille a une ligne par plan et une colonne par navigateur et appareil (par exemple Chromium · Ordinateur, WebKit · iPhone 15). Chaque case affiche un statut :

| Statut | Ce que cela veut dire |
| --- | --- |
| **Réussi** | Chaque étape a fonctionné. |
| **Échec** | Une étape n’a pas fonctionné. Ouvrez la case pour savoir pourquoi. |
| **Réussi, instable** | Il a échoué une fois, puis réussi à une nouvelle tentative. Il fonctionne, mais pas de façon fiable. |
| **Non lancé** | Le plan ne s’est pas exécuté, par exemple parce que l’exécution a été arrêtée, ou que le plan de connexion a échoué. |
| **N/A** | Ne s’applique pas : Firefox n’émule pas les téléphones. |

:::tip[Plans instables]
« Réussi, instable » veut souvent dire que le site était lent, ou qu’une étape désigne un élément de façon trop vague. Lancez le plan avec **Le répéter** pour voir à quelle fréquence il échoue.
:::

Chaque exécution est gardée. Ouvrez **Exécutions** dans le menu pour voir les exécutions passées, la plus récente en premier, avec la place que prend chacune.

## Comprendre un échec

Choisissez une case **Échec** dans la grille. Son détail s’ouvre.

![Une exécution en échec, avec son explication](../../../../assets/screens/fr/report-fail.png)

Il nomme **l’étape en échec**, sous forme de phrase, et dit **pourquoi**, en une phrase. Il montre aussi une capture de la page à ce moment, une vidéo de l’essai en échec et la trace. De là, **Modifier l’étape 3** vous mène directement à l’étape dans l’éditeur, et **Relancer ce plan** le lance une fois de plus.

[Comprendre un échec](/allgreen/fr/run/understand-a-failure/) explique chaque partie, et que faire pour les échecs les plus courants.

## Les captures dans le rapport

Une étape **Prendre une capture d’écran** photographie la page à ce moment du plan. Le rapport les affiche sous **Captures et fichiers téléchargés**, regroupées par plan, avec une image pour chaque navigateur et appareil. Côte à côte, elles permettent de repérer facilement une page qui s’affiche mal sur l’un d’eux.

Cliquez sur une capture pour la voir en entier, même une capture de téléphone tout en hauteur ; **Zoomer** et **Dézoomer** permettent de regarder de plus près, **Tout voir** revient à l’image entière.

Les fichiers qu’un plan télécharge (avec un clic qui **Télécharge un fichier**) y sont aussi listés, et gardés dans le dossier de l’exécution.

## Quand une exécution ne peut pas démarrer

Allgreen vous dit pourquoi, en langage clair, avec un lien pour corriger. Par exemple :

- Un secret n’a pas encore de valeur : donnez-lui-en une dans la page **Secrets**.
- Un navigateur manque : récupérez-le depuis la page **Navigateurs** (ou lancez `npx allgreen install-browsers`).
- Le site est injoignable : vérifiez qu’il tourne, et vérifiez l’**Adresse du site** dans **Réglages du projet**.
