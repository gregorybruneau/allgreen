---
title: "Vérifications d’apparence"
description: "Vérifiez qu’une page ou un élément a toujours la même apparence qu’avant, et acceptez une nouvelle apparence quand elle change exprès."
sidebar:
  order: 4
---

Une **vérification d’apparence** compare une image de la page, ou d’un élément, avec une image enregistrée avant : la **référence**. Elle attrape ce que les autres vérifications ratent : une mise en page cassée, une image manquante, un bouton qui a changé de couleur.

## Ajouter une vérification d’apparence

- **Toute la page, ou ce qui est à l’écran** : choisissez **Ajouter une étape**, puis **Vérifier la page**, et dans **Ce qu’on vérifie**, choisissez **a la même apparence**.
- **Un seul élément** (un en-tête, une carte produit, un graphique) : choisissez **Vérifier un élément**, puis **a la même apparence**, et dites quel élément (voir [Trouver le bon élément](/allgreen/fr/guides/elements/)).

Puis remplissez :

- **Nom de la référence** : chaque apparence d’un plan a son propre nom, par exemple `Accueil` ou `Panier`.
- **Toute la page** (pour l’apparence d’une page) : cochez-la pour comparer toute la page, de haut en bas. Décochée, seul ce qui est à l’écran est comparé.

L’étape se lit, par exemple : Vérifier que la page a la même apparence que « Accueil ».

## La première exécution enregistre la référence

Une vérification d’apparence n’a rien à quoi se comparer la première fois. La première exécution prend donc l’image, l’enregistre comme référence, et réussit. Le rapport le dit : « Cette exécution a enregistré 1 nouvelle référence : les suivantes compareront avec elle. »

Ensuite, chaque exécution compare avec cette référence.

Les références sont enregistrées dans le projet, dans `allgreen/references/`, une image par apparence, navigateur, appareil et système. Une page n’a jamais exactement la même apparence dans Chromium et dans WebKit, sur un ordinateur et sur un téléphone, ou sous Windows et sous macOS : chacun a sa propre référence. La première exécution sur un autre système (macOS après Windows, par exemple) enregistre donc aussi de nouvelles références.

:::tip
Lancez le plan une fois quand la page s’affiche bien, et regardez les nouvelles références avant de vous y fier.
:::

## Zones à ignorer

Certaines parties d’une page changent à chaque visite : la date du jour, un carrousel, une publicité, un compteur « 3 personnes regardent ceci ». Elles feraient échouer la vérification à chaque fois. Laissez-les de côté :

1. Choisissez **Ajouter une zone à ignorer**.
2. Décrivez la zone comme n’importe quel élément (par exemple **Son type et son nom** : type **Région**, nom `Dernières nouvelles`).

Chaque zone à ignorer est recouverte d’un rectangle uni avant la comparaison. Vous pouvez en ajouter plusieurs ; **Retirer la zone à ignorer** en enlève une.

Si une vérification d’apparence échoue avec « La page n’a pas cessé de bouger », ajoutez les parties qui bougent aux zones à ignorer.

## Exigence

**Exigence** règle la différence permise :

- **Stricte : exactement pareil** : pas un seul point ne peut différer.
- **Normale** : une toute petite différence passe, comme le lissage des lettres. Le choix habituel.
- **Souple** : un peu plus de différence passe. Pour les pages qui varient légèrement d’une exécution à l’autre.

## Quand l’apparence change

Quand la page ne ressemble plus à sa référence, la vérification échoue. Ouvrez l’échec dans le rapport : il montre trois images côte à côte.

- **Référence** : l’image enregistrée.
- **Obtenu** : l’apparence de la page lors de cette exécution.
- **Différences** : là où elles diffèrent, en surbrillance.

La phrase dit combien a changé, par exemple : L’apparence a changé : 4,2 % de la zone est différente.

Puis décidez :

- **C’est un bug** : corrigez le site, et relancez.
- **Le changement est voulu** (un nouveau design, une nouvelle photo) : choisissez **Accepter la nouvelle apparence**. L’image obtenue devient la référence : « Acceptée : les prochaines exécutions compareront avec cette apparence. »

Quand beaucoup d’apparences ont changé d’un coup, par exemple après une refonte, **Accepter toutes les nouvelles apparences** en haut du rapport les accepte toutes en une fois.

:::note
Si quelqu’un a accepté une apparence plus récente après cette exécution, Allgreen refuse de la remplacer par une plus ancienne. Relancez le plan pour comparer avec la référence plus récente.
:::

:::caution[Partagez les références avec les plans]
Les références font partie du projet, comme les plans. Si vous partagez le dossier du projet ou le gardez dans git, incluez `allgreen/references/`.
:::
