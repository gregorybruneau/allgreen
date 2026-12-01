---
title: Écrire des étapes
description: Chaque type d’étape que vous pouvez ajouter à un plan, et comment modifier, déplacer et supprimer des étapes.
sidebar:
  order: 1
---

Un plan est une liste d’étapes. Vous ajoutez chacune avec **Ajouter une étape**, qui ouvre une fenêtre avec chaque type d’étape, en quatre groupes. Tapez un mot dans le champ de recherche en haut (comme « cliquer », « vérifier » ou « adresse ») pour en trouver une rapidement.

![La fenêtre « Ajouter une étape »](../../../../assets/screens/fr/add-step.png)

## Aller quelque part

| Étape | Ce qu’elle fait |
| --- | --- |
| **Aller à une page** | Ouvre une page du site, par exemple `/panier`. En général, la première étape d’un plan. |
| **Revenir en arrière** | Revient à la page précédente, comme le bouton Retour du navigateur. |
| **Avancer** | Avance de nouveau après un retour. |
| **Recharger la page** | Charge la page une nouvelle fois, comme le bouton Actualiser du navigateur. |
| **Revenir au premier onglet** | Après un clic qui a ouvert un nouvel onglet, revient à l’onglet où le plan a commencé. |
| **Attendre que…** | Attend qu’un élément apparaisse ou disparaisse, jusqu’à un certain nombre de secondes (de 1 à 120). |
| **Attendre un moment** | Fait une pause d’une durée fixe, en millisecondes (1000 = 1 seconde, 30000 au plus). |

:::tip[Évitez les pauses fixes]
Chaque étape attend déjà que la page soit prête. Utilisez **Attendre que…** quand quelque chose de lent doit apparaître ou disparaître (un indicateur de chargement), et **Attendre un moment** seulement en dernier recours.
:::

## Agir sur la page

| Étape | Ce qu’elle fait |
| --- | --- |
| **Cliquer** | Clique sur un bouton, un lien, un onglet ou tout autre élément. Dans **Type de clic** : **Clic simple**, **Double clic** ou **Clic droit**. |
| **Survoler un élément** | Passe la souris sur un élément sans cliquer : menus qui s’ouvrent au survol, infobulles. |
| **Remplir un champ** | Tape un texte dans un champ : e-mail, recherche, mot de passe. Laissez **Texte à saisir** vide pour vider le champ. |
| **Choisir dans une liste** | Sélectionne une option dans une liste déroulante, par exemple un pays ou une taille. Cochez **Plusieurs options** pour une liste qui en accepte plusieurs. |
| **Cocher ou décocher** | Coche ou décoche une case, ou choisit un bouton radio. Dans **Laisser la case** : **Cochée** ou **Non cochée**. |
| **Appuyer sur une touche** | Appuie sur une touche comme `Enter`, `Tab`, `Escape` ou `ArrowDown`, sur la page ou, avec **Appuyer dans un élément précis**, dans un champ donné. |
| **Envoyer un fichier** | Envoie un fichier par un formulaire, par exemple un CV ou une photo. |
| **Glisser-déposer** | Fait glisser un élément (**L’élément à glisser**) et le dépose sur un autre (**Le déposer sur**). |
| **Faire défiler jusqu’à un élément** | Fait défiler jusqu’à ce qu’un élément soit à l’écran. |
| **Faire défiler la page** | Fait défiler toute la page **Vers le bas** ou **Vers le haut** de 1 à 20 écrans : pour charger plus de résultats ou atteindre le bas. |
| **Donner le focus à un élément** | Place le curseur dans un élément sans cliquer dessus. |
| **Toucher un élément** | Touche un élément du doigt, sur un téléphone ou une tablette. Sur un ordinateur, clique dessus. |
| **Répondre à la prochaine boîte de dialogue** | Dit comment répondre à la prochaine boîte de dialogue du navigateur (« Êtes-vous sûr ? ») : **Accepter (OK)** ou **Refuser (Annuler)**, avec un **Texte à saisir (facultatif)** quand la boîte de dialogue pose une question. Placez-la **avant** le clic qui l’affiche. |

:::note[Certains champs réagissent à chaque touche]
Un champ de recherche qui fait des suggestions pendant la frappe peut ignorer un texte rempli d’un seul coup. Dans **Remplir un champ**, cochez **Taper touche par touche (pour les champs qui réagissent à chaque touche)**.
:::

### Ce que fait un clic ensuite

Une étape **Cliquer** a un réglage **Ce que fait le clic** :

- **Rien de plus** : le cas habituel.
- **Ouvre un nouvel onglet (les étapes suivantes s’y passent)** : les étapes suivantes agissent sur le nouvel onglet. Utilisez **Revenir au premier onglet** pour revenir.
- **Télécharge un fichier** : le plan attend le téléchargement. Dans **Son nom contient (facultatif)**, vous pouvez vérifier son nom, par exemple `facture` ou `.pdf`. Le fichier est gardé dans le rapport.

## Vérifier

Les vérifications font l’utilité d’un plan : elles réussissent ou échouent. La fenêtre propose trois familles :

- **Vérifier un élément** : un élément est affiché, caché, contient un texte, est activé, coché, vide…
- **Vérifier la page** : son adresse, son titre, sa dernière boîte de dialogue, ou son apparence.
- **Vérifier un champ** : la valeur que contient un champ.

Après avoir choisi une famille, choisissez la vérification exacte dans **Ce qu’on vérifie**. Voir [Vérifications](/allgreen/fr/write/checks/) pour toutes, et [Vérifications d’apparence](/allgreen/fr/write/looks/) pour comparer l’apparence d’une page.

## Garder une trace

| Étape | Ce qu’elle fait |
| --- | --- |
| **Prendre une capture d’écran** | Photographie la page à ce moment du plan. Donnez-lui un **Nom de la capture**, comme `Panier rempli`, pour la retrouver dans le rapport. Dans **Ce qu’on capture** : **Ce qui est à l’écran**, **Toute la page** ou **Un seul élément**. |

## Modifier, déplacer et supprimer des étapes

Chaque étape s’affiche comme une phrase, par exemple : Cliquer sur le bouton « Ajouter au panier ».

- **Modifier** ouvre les champs de l’étape ; **Fermer** la replie en sa phrase. Une seule étape est ouverte à la fois.
- **Que faire**, en haut d’une étape ouverte, change son type. Ce qui a encore un sens est gardé : l’élément, le texte saisi, l’adresse.
- Les boutons fléchés montent ou descendent une étape.
- Le bouton corbeille supprime une étape.

Rien n’est enregistré tant que vous n’avez pas choisi **Enregistrer**. Une étape qui a un problème affiche **À corriger**, et le champ à corriger dit pourquoi.

![Une étape ouverte avec ses champs](../../../../assets/screens/fr/step-fields.png)

## Utiliser un secret

Un mot de passe ne doit pas être écrit dans un plan : les plans sont des fichiers que vous pouvez partager. Gardez-le plutôt comme **secret**.

1. Dans une étape **Remplir un champ** (ou **Choisir dans une liste**, ou une vérification de la valeur d’un champ), cochez **Utiliser un secret**.
2. Dans **Secret**, choisissez un secret ou tapez un nouveau nom, en majuscules, par exemple `PASSWORD`.
3. Si le secret n’a pas encore de valeur, un champ **Valeur de PASSWORD** apparaît : tapez la valeur et choisissez **Définir**. Elle est enregistrée tout de suite, sur cet ordinateur seulement, et n’est jamais réaffichée.

L’étape se lit alors avec des points à la place de la valeur, par exemple : Remplir « Mot de passe » avec ••••.

Vous pouvez aussi ajouter, modifier ou effacer des secrets dans la page **Secrets**.

![La page Secrets](../../../../assets/screens/fr/secrets.png)

:::caution
Un secret n’apparaît jamais dans le rapport ni dans le plan. Mais un secret tapé dans un champ ordinaire (pas un champ de mot de passe) est lisible dans les captures, les vidéos et les traces de l’exécution.
:::

## Envoyer un fichier

Dans une étape **Envoyer un fichier**, choisissez **Choisir un fichier…** et prenez le fichier sur votre ordinateur. Allgreen le copie dans le projet (dans `allgreen/files/`), pour que le plan le retrouve sur tout ordinateur où va le projet. Vous pouvez choisir plusieurs fichiers.

:::note[Sous le capot]
Chaque étape devient un [`test.step`](https://playwright.dev/docs/api/class-test#test-step), nommé par sa phrase. **Aller à une page** est [`page.goto`](https://playwright.dev/docs/api/class-page#page-goto) ; les actions sont les méthodes [`click`](https://playwright.dev/docs/api/class-locator#locator-click), [`fill`](https://playwright.dev/docs/api/class-locator#locator-fill) (ou [`pressSequentially`](https://playwright.dev/docs/api/class-locator#locator-press-sequentially), touche par touche), [`selectOption`](https://playwright.dev/docs/api/class-locator#locator-select-option), [`setChecked`](https://playwright.dev/docs/api/class-locator#locator-set-checked), [`press`](https://playwright.dev/docs/api/class-locator#locator-press), [`setInputFiles`](https://playwright.dev/docs/api/class-locator#locator-set-input-files), [`dragTo`](https://playwright.dev/docs/api/class-locator#locator-drag-to), [`hover`](https://playwright.dev/docs/api/class-locator#locator-hover) et [`tap`](https://playwright.dev/docs/api/class-locator#locator-tap) de Playwright (voir [Actions](https://playwright.dev/docs/input)). Les étapes attendent la page d’elles-mêmes grâce à l’[attente automatique](https://playwright.dev/docs/actionability) ; **Attendre un moment** est [`page.waitForTimeout`](https://playwright.dev/docs/api/class-page#page-wait-for-timeout).
:::
