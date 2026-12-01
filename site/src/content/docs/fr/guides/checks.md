---
title: "Vérifications"
description: "Chaque vérification qu’un plan peut faire sur un élément, sur la page ou sur un champ."
sidebar:
  order: 3
---

Une **vérification** est une étape qui réussit ou échoue. C’est ainsi qu’un plan vous dit que votre site marche : « le message de confirmation est affiché », « le panier indique 2 articles », « l’adresse se termine par /merci ».

Pour en ajouter une, choisissez **Ajouter une étape**, puis l’une des trois familles sous **Vérifier** :

- **Vérifier un élément** : quelque chose sur la page.
- **Vérifier la page** : son adresse, son titre, sa dernière boîte de dialogue, son apparence.
- **Vérifier un champ** : ce que contient un champ.

Puis choisissez la vérification exacte dans **Ce qu’on vérifie**. Vous pouvez la changer plus tard, et l’élément reste.

:::note[Les vérifications attendent un peu]
Une vérification n’échoue pas au premier coup d’œil. Elle attend de réussir, pendant quelques secondes (la **Patience** réglée dans **Réglages du projet**), puis échoue. Vous n’avez donc pas besoin de pauses avant une vérification.
:::

## Vérifier un élément

D’abord, dites quel élément, comme pour toute étape (voir [Trouver le bon élément](/allgreen/fr/guides/elements/)). Puis, dans **Ce qu’on vérifie** :

| Ce qu’on vérifie | Réussit quand |
| --- | --- |
| **est affiché** | L’élément est visible sur la page. La vérification la plus courante. |
| **n’est pas affiché** | L’élément est absent ou caché : un message d’erreur parti, une fenêtre fermée. |
| **est dans la page, même caché** | L’élément existe dans la page, visible ou non. |
| **contient un texte** | Le texte de l’élément contient le **Texte attendu**. |
| **combien il y en a** | Exactement **Combien** d’éléments correspondent (`0` ou plus). Par exemple, 3 lignes dans le panier. |
| **est activé** | Un bouton ou un champ peut être utilisé. |
| **est désactivé** | Un bouton ou un champ est grisé et ne peut pas être utilisé. |
| **est coché** | Une case à cocher ou un bouton radio est coché. |
| **est modifiable** | On peut taper dans le champ (il n’est ni en lecture seule ni désactivé). |
| **est vide** | Un champ ne contient rien, ou un élément n’a pas de texte. |
| **a le focus** | L’élément a le curseur, par exemple le champ dans lequel vous tapez. |
| **est à l’écran sans défiler** | L’élément est visible à l’écran tel quel, sans faire défiler. |
| **a un attribut** | L’une des propriétés cachées de l’élément a une valeur donnée (voir plus bas). |
| **a la même apparence** | L’élément a la même apparence qu’une image enregistrée. Voir [Vérifications d’apparence](/allgreen/fr/guides/looks/). |

### L’inverse

La plupart des vérifications d’élément ont une case **L’inverse (vérifie que ce n’est pas le cas)**. Cochez-la pour vérifier le contraire : « n’est pas activé », « n’est pas coché », « ne contient pas le texte », « le nombre n’est pas 3 ».

**est affiché** et **n’est pas affiché** sont déjà l’inverse l’une de l’autre, elles n’ont donc pas de case. **a la même apparence** n’en a pas non plus.

### Texte exact

Avec **contient un texte**, le texte n’a besoin d’être qu’une partie du texte de l’élément : `2 articles` réussit pour « Votre panier : 2 articles ». Cochez **Exactement ce texte** quand tout le texte doit être ce texte.

### Comptages

**combien il y en a** compte chaque élément qui correspond à la description, par exemple chaque bouton « Retirer », ou chaque élément de liste dans la région « Panier ». Utilisez-la pour vérifier qu’ajouter un produit ajoute une ligne, ou qu’une recherche ne trouve rien (`0`).

### Attributs

Certaines choses ne sont pas visibles comme du texte, mais la page les contient : où mène un lien, la description d’une image. **a un attribut** les vérifie :

- **Attribut** : son nom, par exemple `href` pour l’adresse d’un lien, ou `alt` pour la description d’une image.
- **Sa valeur** : la valeur attendue.

Demandez à un développeur si vous n’êtes pas sûr du nom de l’attribut.

## Vérifier la page

| Ce qu’on vérifie | Réussit quand |
| --- | --- |
| **son adresse** | L’**Adresse de la page** contient le texte que vous donnez, par exemple `/merci` après une commande. Cochez **Exactement cette adresse** pour une correspondance exacte. |
| **son titre** | Le **Titre de la page** (le nom dans l’onglet du navigateur) contient le texte. Cochez **Exactement ce titre** pour une correspondance exacte. |
| **sa dernière boîte de dialogue** | La dernière boîte de dialogue du navigateur (« Êtes-vous sûr ? », « Enregistré ! ») avait un message qui contient **Son message contient**. |
| **a la même apparence** | La page a la même apparence qu’une image enregistrée. Voir [Vérifications d’apparence](/allgreen/fr/guides/looks/). |

### Messages des boîtes de dialogue

Les boîtes de dialogue du navigateur sont les petites fenêtres grises qu’affiche le navigateur lui-même, avec un bouton OK et parfois Annuler. Pour en vérifier une :

1. Avant le clic qui l’affiche, ajoutez **Répondre à la prochaine boîte de dialogue** et choisissez **Accepter (OK)** ou **Refuser (Annuler)**. Sans cela, la boîte de dialogue est refusée.
2. Ajoutez le clic.
3. Ajoutez **Vérifier la page**, avec **sa dernière boîte de dialogue**, et tapez une partie du message attendu.

L’étape se lit : Vérifier que le message de la dernière boîte de dialogue contient « Êtes-vous sûr ».

:::note
Une fenêtre dessinée par le site lui-même (la plupart des bannières de cookies, les fenêtres de connexion) n’est pas une boîte de dialogue du navigateur : vérifiez-la comme un élément.
:::

## Vérifier un champ

**sa valeur** réussit si un champ contient exactement la **Valeur attendue** : par exemple un code postal rempli pour vous, ou la quantité dans le panier.

- Pour une liste qui accepte plusieurs choix, cochez **Plusieurs valeurs (une liste à choix multiples)** et donnez chaque valeur (**En ajouter un** en ajoute une autre).
- La valeur attendue peut être un secret : cochez **Utiliser un secret** (voir [Écrire des étapes](/allgreen/fr/guides/writing-steps/#utiliser-un-secret)).
