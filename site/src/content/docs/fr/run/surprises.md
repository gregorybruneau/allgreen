---
title: Bannières et imprévus
description: Fermez les bannières de cookies et les fenêtres surgissantes dès qu’elles apparaissent, et faites échouer un plan quand la page a une erreur.
sidebar:
  order: 3
---

Certaines choses peuvent arriver sur n’importe quelle page, à tout moment : une bannière de cookies, une fenêtre « Abonnez-vous à notre newsletter », une bulle de discussion. Écrire une étape pour elles dans chaque plan serait fastidieux, et elles n’apparaissent pas toujours. La carte **Bannières et imprévus** des **Réglages du projet** s’en occupe une fois pour toutes, pour chaque plan.

## Fermer une bannière dès qu’elle apparaît

1. Ouvrez **Réglages du projet** et allez à **Bannières et imprévus**.
2. Cliquez sur **Ajouter quelque chose à fermer dès que ça apparaît**.
3. Dans **Quand ceci apparaît (une bannière de cookies, une fenêtre de newsletter…)**, décrivez quelque chose qui n’apparaît que quand la bannière est là, par exemple le titre « Nous utilisons des cookies », ou la bannière elle-même.
4. Dans **Cliquer sur ceci pour la fermer**, décrivez le bouton qui la ferme, par exemple le bouton « Tout accepter ».
5. Cliquez sur **Enregistrer**.

Vous décrivez l’un et l’autre de la même façon que l’élément d’une étape (voir [le guide sur les éléments](/allgreen/fr/write/elements/)).

Désormais, dans chaque plan, sur chaque navigateur et appareil : chaque fois que cette bannière gêne avant qu’une étape agisse sur la page, Allgreen clique d’abord sur le bouton de fermeture, puis poursuit l’étape. Si la bannière n’apparaît jamais, rien ne se passe, et le plan n’échoue pas. Cela fonctionne aussi dans un onglet qu’un clic a ouvert.

Chacune apparaît comme une carte, **Bannière 1**, **Bannière 2**… Vous pouvez en ajouter jusqu’à 10. Pour en retirer une, cliquez sur le bouton de suppression de sa carte.

:::tip
Choisissez un bouton de fermeture toujours présent dans la bannière, comme « Tout accepter » ou « Fermer ». S’il est ambigu, les clics peuvent échouer : précisez-le avec une zone ou une position, comme dans n’importe quelle étape.
:::

:::note
N’ajoutez pas en plus dans vos plans une étape qui clique sur la même bannière : une fois qu’Allgreen l’a fermée, cette étape ne la trouverait plus.
:::

![La carte Bannières et imprévus : une bannière de cookies à fermer, décrite par son texte et son bouton Consent](../../../../assets/screens/fr/settings-surprises.png)

## Échouer quand la page a une erreur

Une page peut avoir des erreurs dans son propre code : un bouton qui ne fait rien, une partie de la page qui ne se charge jamais. Les visiteurs ne voient pas l’erreur elle-même, seulement que quelque chose ne va pas.

Activez l’interrupteur **Échouer quand la page a une erreur**, sous les bannières, pour les repérer. Alors, quand la page a une erreur pendant qu’une étape s’exécute, **cette étape échoue**, avec le message :

> La page a eu une erreur : « …le message de l’erreur lui-même… ».

Cela vaut pour tous les onglets du plan. C’est désactivé par défaut, car beaucoup de sites ont des erreurs sans conséquence. Activez-le si votre site ne devrait en avoir aucune.

:::tip
Si un plan se met à échouer après l’avoir activé, montrez le message d’erreur à un développeur : c’est souvent un vrai problème passé inaperçu.
:::

:::note[Sous le capot]
**Fermer une bannière dès qu’elle apparaît** est [`page.addLocatorHandler`](https://playwright.dev/docs/api/class-page#page-add-locator-handler) : Playwright lance le clic de fermeture chaque fois que la bannière bloque une étape. **Échouer quand la page a une erreur** écoute l’[événement `weberror`](https://playwright.dev/docs/api/class-browsercontext#browser-context-event-web-error) du contexte du navigateur.
:::
