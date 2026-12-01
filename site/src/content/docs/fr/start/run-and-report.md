---
title: "Lancer et lire le rapport"
description: "Lancez un plan ou tous, puis lisez les résultats et comprenez un échec."
sidebar:
  order: 4
---

Quand vous lancez un plan, Allgreen ouvre de vrais navigateurs sur votre ordinateur et fait chaque étape, sur chaque navigateur et appareil du projet. Puis il affiche un rapport en mots simples.

## Lancer vos plans

- **Un plan** : dans l’éditeur, choisissez **Lancer ce plan**. Ou, sur la page **Plans**, utilisez le bouton de lancement sur la ligne du plan.
- **Tous les plans** : sur la page **Plans**, choisissez **Lancer tout**.

Le rapport s’ouvre tout de suite et se met à jour tout seul pendant que les plans s’exécutent. Pour arrêter avant la fin, choisissez **Arrêter l’exécution**.

:::note
Si le projet a un plan de connexion, il s’exécute toujours en premier, pour que les autres plans démarrent connectés.
:::

### Lancer autrement

Dans l’éditeur, **Lancer autrement…** propose deux autres façons de lancer un plan :

- **Le répéter**, de 2 à 10 fois : pour savoir s’il passe toujours, ou seulement parfois.
- **Le regarder dans une fenêtre de navigateur** : sur un navigateur et un appareil, au ralenti, pour voir ce qui se passe. Cochez **Pas à pas** pour qu’il s’arrête avant chaque étape jusqu’à ce que vous choisissiez **Continuer** (ou **Tout jouer**).

## Les résultats

![Un rapport tout vert](../../../../assets/screens/fr/report-pass.png)

En haut, le rapport résume :

- **Tout est vert** : chaque plan a réussi sur chaque navigateur et appareil.
- Sinon, combien de plans sont en échec, ou n’ont pas été lancés.

En dessous, la grille a une ligne par plan et une colonne par navigateur et appareil (par exemple Chromium · Ordinateur, WebKit · iPhone 15). Chaque case affiche un état :

| État | Ce qu’il veut dire |
| --- | --- |
| **Réussi** | Chaque étape a marché. |
| **Échec** | Une étape n’a pas marché. Ouvrez la case pour voir pourquoi. |
| **Réussi, instable** | Il a échoué une fois, puis réussi à une nouvelle tentative. Il marche, mais pas de façon fiable. |
| **Non lancé** | Le plan ne s’est pas exécuté, par exemple parce que l’exécution a été arrêtée, ou que le plan de connexion a échoué. |
| **N/A** | Ne s’applique pas : Firefox n’émule pas les téléphones. |

:::tip[Plans instables]
« Réussi, instable » veut souvent dire que le site était lent, ou qu’une étape désigne un élément de façon trop vague. Lancez le plan avec **Le répéter** pour voir à quelle fréquence il échoue.
:::

Chaque exécution est gardée. Ouvrez **Exécutions** dans le menu pour voir les exécutions passées, la plus récente en premier.

## Comprendre un échec

Choisissez une case **Échec** dans la grille. Son détail s’ouvre.

![Une exécution en échec avec son explication](../../../../assets/screens/fr/report-fail.png)

Vous voyez :

- **L’étape en échec**, sous forme de phrase : par exemple, Étape 3 : Vérifier que « Livraison gratuite » est visible.
- **Pourquoi**, en une phrase : par exemple, « Livraison gratuite » n’est pas affiché sur la page. Ou : Aucun élément ne correspond : vérifiez son texte ou son type d’élément sur la page.
- **La page au moment de l’échec** : une capture de la page à ce moment-là. Cliquez dessus pour l’agrandir.
- **Vidéo de l’essai en échec** : ce qu’a fait le navigateur, jusqu’à l’échec.
- **La trace** : un enregistrement complet de l’exécution, pour un développeur. **Ouvrir la trace** pour la rejouer pas à pas, ou **Télécharger la trace** pour l’envoyer.

De là, **Modifier l’étape 3** vous mène directement à l’étape dans l’éditeur, et **Relancer ce plan** le lance une fois de plus. Pour relancer tous les plans en échec, utilisez **Relancer les plans en échec** en haut du rapport.

:::caution[La trace contient ce qui a été saisi]
La trace contient tout ce qui a été saisi pendant l’exécution, mots de passe compris. Ne la partagez qu’avec une personne de confiance. Les captures et les vidéos montrent aussi ce qui était à l’écran : un champ de mot de passe affiche des points, mais un secret saisi dans un champ ordinaire est lisible.
:::

## Les captures dans le rapport

Une étape **Prendre une capture d’écran** prend une image de la page à ce moment du plan. Le rapport les affiche sous **Captures et fichiers téléchargés**, regroupées par plan, avec une image pour chaque navigateur et appareil. Côte à côte, elles permettent de repérer facilement une page qui s’affiche mal sur l’un d’eux.

Les fichiers qu’un plan télécharge (avec un clic qui **Télécharge un fichier**) y sont listés aussi, et gardés dans le dossier de l’exécution.

## Quand une exécution ne peut pas démarrer

Allgreen vous dit pourquoi, en mots simples, avec un lien pour corriger. Par exemple :

- Un secret n’a pas encore de valeur : donnez-lui-en une sur la page **Secrets**.
- Un navigateur manque : installez-le depuis la page **Navigateurs** (ou lancez `npx allgreen install-browsers`).
- Le site est injoignable : vérifiez qu’il tourne, et vérifiez l’**Adresse du site** dans **Réglages du projet**.
