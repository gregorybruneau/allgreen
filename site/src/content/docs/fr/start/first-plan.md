---
title: Votre premier plan
description: Créez un plan, ajoutez quelques étapes et une vérification, et enregistrez-le.
sidebar:
  order: 4
---

Un **plan** est un court scénario sur votre site, écrit étape par étape : aller à une page, cliquer sur quelque chose, remplir un champ, puis vérifier que le bon résultat s’est produit.

Dans cet exemple, vous vérifiez qu’un visiteur peut faire une recherche dans la boutique et trouver un produit.

## Créer le plan

1. Ouvrez **Plans** dans le menu.
2. Dans **Nom du nouveau plan**, tapez un nom, par exemple `Rechercher un produit`.
3. Choisissez **Créer le plan**.

![La liste des plans](../../../../assets/screens/fr/plans.png)

Le plan s’ouvre dans l’éditeur. Il a déjà une étape : **Aller à /**, la page d’accueil de votre site.

![Un plan ouvert dans l’éditeur](../../../../assets/screens/fr/editor.png)

Chaque étape se lit comme une phrase. Choisissez **Modifier** sur une étape pour voir ses champs, et **Fermer** pour la replier.

## Étape 1 : aller à une page

La première étape va à la page d’accueil. Pour commencer ailleurs, ouvrez l’étape et changez **Adresse de la page** : tapez la fin de l’adresse, en commençant par `/`, par exemple `/boutique`. L’adresse du site elle-même vient des [réglages du projet](/allgreen/fr/start/first-project/).

## Étape 2 : remplir un champ

1. Choisissez **Ajouter une étape**. Une fenêtre liste toutes les sortes d’étapes.
2. Choisissez **Remplir un champ**. Vous pouvez aussi taper « remplir » dans la zone de recherche en haut.

   ![La fenêtre « Ajouter une étape »](../../../../assets/screens/fr/add-step.png)

3. Indiquez quel champ. Sous **Le reconnaître à**, gardez **Son libellé**, et dans **Texte à chercher** tapez le libellé affiché à côté du champ, par exemple `Rechercher`.
4. Dans **Texte à saisir**, tapez `mug bleu`.

L’étape se lit maintenant : Remplir « Rechercher » avec « mug bleu ».

:::tip[Vous ne savez pas comment désigner l’élément ?]
Choisissez **Choisir dans la page**. Une fenêtre s’ouvre sur votre site : cliquez-y sur l’élément, et Allgreen remplit les champs pour vous. Voir [Trouver le bon élément](/allgreen/fr/write/elements/).
:::

## Étape 3 : cliquer sur un bouton

1. Choisissez **Ajouter une étape**, puis **Cliquer**.
2. **Le reconnaître à** est réglé sur **Son type et son nom**, avec **Type d’élément** réglé sur **Bouton**. Dans **Nom affiché**, tapez le texte du bouton, par exemple `Rechercher`.

L’étape se lit : Cliquer sur le bouton « Rechercher ».

## Étape 4 : vérifier le résultat

Un plan est utile quand il vérifie quelque chose. Ici, vous vérifiez que le produit s’affiche.

1. Choisissez **Ajouter une étape**, puis **Vérifier un élément**.
2. **Ce qu’on vérifie** est réglé sur **est affiché**. Gardez-le.
3. Indiquez quel élément. Pour un texte de la page, réglez **Le reconnaître à** sur **Son texte visible**, et dans **Texte à chercher** tapez `Mug bleu`.

L’étape se lit : Vérifier que « Mug bleu » est visible.

:::note
Les étapes attendent la page d’elles-mêmes : un clic attend que le bouton s’affiche, et une vérification attend quelques secondes que le texte apparaisse. Vous n’avez pas besoin d’ajouter de pauses.
:::

## Enregistrer

Choisissez **Enregistrer**. Vous voyez **Plan enregistré**.

S’il manque quelque chose, Allgreen dit quelle étape et quel champ, et n’enregistre pas. Corrigez, puis enregistrez de nouveau. Si vous quittez l’éditeur avant d’enregistrer, Allgreen vous demande s’il faut quitter sans enregistrer.

## Ensuite

[Lancez votre plan et lisez le rapport](/allgreen/fr/start/run-and-report/).
