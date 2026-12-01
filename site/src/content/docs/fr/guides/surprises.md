---
title: "Imprévus"
description: "Fermez les bannières de cookies et les fenêtres surgissantes dès qu’elles apparaissent, et faites échouer un plan quand la page a une erreur."
sidebar:
  order: 8
---

Certaines choses peuvent arriver sur n’importe quelle page, à n’importe quel moment : une bannière de cookies, une fenêtre « Abonnez-vous à notre newsletter », une bulle de discussion. Écrire une étape pour elles dans chaque plan serait fastidieux, et elles n’apparaissent pas toujours. La partie **Imprévus** des **Réglages du projet** s’en occupe une fois pour toutes, pour chaque plan.

## Fermer une bannière dès qu’elle apparaît

1. Ouvrez **Réglages du projet** et allez à **Imprévus**.
2. Cliquez sur **Ajouter quelque chose à fermer dès que ça apparaît**.
3. Dans **Quand ceci apparaît (une bannière de cookies, une fenêtre de newsletter…)**, décrivez quelque chose qui n’apparaît que lorsque la bannière est là, par exemple le titre « Nous utilisons des cookies », ou la bannière elle-même.
4. Dans **Cliquer sur ceci pour la fermer**, décrivez le bouton qui la ferme, par exemple le bouton « Tout accepter ».
5. Cliquez sur **Enregistrer**.

Vous décrivez l’un et l’autre de la même façon que l’élément d’une étape (voir [le guide sur les éléments](/allgreen/fr/guides/elements/)).

Désormais, dans chaque plan, sur chaque navigateur et appareil : chaque fois que cette bannière gêne avant qu’une étape agisse sur la page, Allgreen clique d’abord sur le bouton de fermeture, puis continue l’étape. Si la bannière n’apparaît jamais, rien ne se passe, et le plan n’échoue pas. Cela marche aussi dans un onglet qu’un clic a ouvert.

Vous pouvez en ajouter jusqu’à 10. Pour en retirer une, cliquez sur le bouton de retrait à côté.

:::tip
Choisissez un bouton de fermeture qui est toujours là dans la bannière, comme « Tout accepter » ou « Fermer ». S’il est ambigu, les clics peuvent échouer : précisez-le avec une zone ou une position, comme dans n’importe quelle étape.
:::

:::note
N’ajoutez pas en plus, dans vos plans, une étape qui clique sur la même bannière : une fois qu’Allgreen l’a fermée, cette étape ne la trouverait plus.
:::

## Échouer quand la page a une erreur

Une page peut avoir des erreurs dans son propre code (JavaScript) : un bouton qui ne fait rien, une partie de la page qui ne se charge jamais. Les visiteurs ne voient pas l’erreur elle-même, seulement que quelque chose ne va pas.

Activez **Échouer quand la page a une erreur** pour les attraper. Alors, quand la page a une erreur pendant qu’une étape s’exécute, **cette étape échoue**, avec le message :

> La page a eu une erreur : « …le message de l’erreur elle-même… ».

Cela vaut dans chaque onglet du plan. C’est désactivé par défaut, car beaucoup de sites ont des erreurs sans conséquence. Activez-le si votre site ne devrait en avoir aucune.

:::tip
Si un plan se met à échouer après que vous avez activé ce réglage, montrez le message d’erreur à un développeur : c’est souvent un vrai problème passé inaperçu.
:::
