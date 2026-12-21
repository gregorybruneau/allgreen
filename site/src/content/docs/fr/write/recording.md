---
title: Enregistrer, ou désigner en cliquant
description: Créez des étapes en parcourant votre site, ou remplissez l’élément d’une étape en cliquant dessus dans la page.
sidebar:
  order: 3
---

Vous n’avez pas à taper vous-même chaque étape et chaque élément. Allgreen a deux façons de les construire en cliquant sur votre site :

- **Créer en naviguant** : faites tout le parcours vous-même, et vos clics et vos saisies deviennent des étapes.
- **Choisir dans la page** : pour une étape, cliquez sur l’élément dans la page, et Allgreen remplit la façon de le reconnaître.

## Enregistrer un parcours

1. Ouvrez un plan dans l’éditeur (un nouveau, ou un plan que vous voulez poursuivre).
2. Choisissez **Créer en naviguant**. Une fenêtre de navigateur s’ouvre sur votre site, à la page où le plan est allé en dernier (sa dernière étape **Aller à une page**), ou à la page d’accueil.
3. Faites votre parcours dans cette fenêtre : cliquez, tapez, choisissez dans des listes, cochez des cases.
4. Chaque action s’affiche au fur et à mesure dans l’éditeur sous **Étapes du parcours**, sous forme de phrase.
5. Quand vous avez fini, choisissez **Terminer le parcours** dans l’éditeur, ou fermez simplement la fenêtre.

Les étapes sont ajoutées à la fin du plan, **pas encore enregistrées**. Relisez-les, corrigez ce qui doit l’être, puis ajoutez vos vérifications et choisissez **Enregistrer**.

:::caution[Ajoutez vous-même les vérifications]
L’enregistrement ne crée que des **actions**, jamais de vérifications. Un plan sans vérification prouve seulement que les clics ont fonctionné. Après l’enregistrement, ajoutez au moins une vérification, comme « le message de confirmation est affiché » (voir [Vérifications](/allgreen/fr/write/checks/)).
:::

## Ce qui devient une étape

| Vous faites ceci dans la fenêtre | Cela devient |
| --- | --- |
| Cliquer (clic simple, double ou droit) | **Cliquer** |
| Un clic qui ouvre un nouvel onglet | **Cliquer**, avec **Ouvre un nouvel onglet (les étapes suivantes s’y passent)** |
| Un clic qui télécharge un fichier | **Cliquer**, avec **Télécharge un fichier** |
| Taper dans un champ | **Remplir un champ** |
| Choisir dans une liste déroulante | **Choisir dans une liste** |
| Cocher ou décocher une case, choisir un bouton radio | **Cocher ou décocher** |
| Appuyer sur une touche (Entrée, Tab, Échap…) | **Appuyer sur une touche** |
| Aller à une autre page du site par son adresse | **Aller à une page** |
| Choisir un fichier que le projet a déjà | **Envoyer un fichier** |

Chaque élément est reconnu comme une personne le décrirait, par exemple : Cliquer sur le bouton « Ajouter au panier ».

### Les mots de passe deviennent des secrets

Un texte tapé dans un champ de mot de passe n’est jamais écrit dans le plan. Allgreen le garde comme [secret](/allgreen/fr/write/steps/#utiliser-un-secret), nommé d’après le champ (par exemple `PASSWORD`), et l’étape utilise ce secret. À la fin, l’éditeur liste les secrets qu’il a créés. Vous pouvez changer leur valeur dans la page **Secrets**.

## Démarrer connecté

Si le projet a un plan de connexion (choisi dans **Réglages du projet**), la fenêtre s’ouvre déjà connectée, avec la session de la dernière exécution qui s’est connectée. L’éditeur l’indique : « Connecté avec la session de l’exécution du… ».

Si aucune exécution ne s’est encore connectée, il indique « Pas de session : lancez d’abord une exécution pour démarrer connecté. » Lancez vos plans une fois, puis enregistrez de nouveau.

## Onglets

Un plan suit un onglet à la fois : le premier, et un onglet qu’un clic a ouvert. Quand vous revenez au premier onglet et y agissez, Allgreen ajoute pour vous une étape **Revenir au premier onglet**.

Ce que vous faites dans tout autre onglet n’est pas ajouté.

## Ce qui n’est pas ajouté, et pourquoi

Certaines actions ne peuvent pas devenir une étape. Elles sont listées sous **Non ajoutées**, avec la raison :

- **Envoi de fichier** d’un fichier que le projet n’a pas encore : ajoutez cette étape à la main, pour choisir le fichier. Il est ensuite gardé dans le projet.
- **Clic avec un autre bouton de la souris**, ou avec une touche enfoncée (Ctrl, Maj…) : non pris en charge.
- **Élément sans nom visible** : Allgreen ne peut pas le décrire d’une façon qui dure. Ajoutez cette étape à la main, et voyez [Trouver le bon élément](/allgreen/fr/write/elements/), ou utilisez [Choisir dans la page](#choisir-dans-la-page).
- **Fait dans un onglet que le plan ne suit pas** : seuls le premier et celui qu’un clic a ouvert le sont.
- **Page d’un autre site** : un plan reste sur le site du projet. Les connexions par un autre site (une page de paiement, « Se connecter avec… ») ne peuvent pas être enregistrées.
- **Action non prise en charge** : ajoutez cette étape à la main.

## Limites

- La fenêtre est Chromium, à la taille d’un écran d’ordinateur. Le plan s’exécute quand même sur chaque navigateur et appareil du projet.
- Un seul enregistrement à la fois.
- Juste après le chargement d’une page, une action très rapide peut être manquée sans être listée. Si une étape manque, ajoutez-la à la main.

## Choisir dans la page

Quand vous écrivez une étape à la main, Allgreen peut remplir son élément pour vous :

1. Dans l’étape, sous **L’élément**, choisissez **Choisir dans la page**.
2. Une fenêtre de navigateur s’ouvre sur la page où agit l’étape (la page de la dernière étape **Aller à une page** qui la précède).
3. Cliquez sur l’élément dans cette fenêtre. Allgreen ferme la fenêtre et remplit pour vous les champs de **Le reconnaître à**.

Choisissez **Annuler** pour abandonner.

Le premier clic dans cette fenêtre choisit l’élément. Un élément qui n’apparaît qu’après d’autres clics (un menu ouvert, un formulaire rempli) est plus simple à décrire vous-même. Si Allgreen dit qu’il ne sait pas encore désigner cet élément, décrivez-le vous-même : [Trouver le bon élément](/allgreen/fr/write/elements/) explique toutes les façons.

:::note[Sous le capot]
**Créer en naviguant** lance l’enregistreur de Playwright lui-même, celui de [codegen](https://playwright.dev/docs/codegen), et transforme chaque action qu’il signale en étape plutôt qu’en code. **Choisir dans la page** utilise [`page.pickLocator`](https://playwright.dev/docs/api/class-page#page-pick-locator) : Playwright choisit la [façon la plus solide de désigner](https://playwright.dev/docs/locators) l’élément sur lequel vous cliquez, et Allgreen la transforme en champs de **Le reconnaître à**.
:::
