---
title: Onglets, boîtes de dialogue et téléchargements
description: Suivez un lien qui ouvre un nouvel onglet, répondez aux fenêtres « Êtes-vous sûr ? », vérifiez un fichier téléchargé, et atteignez les cadres intégrés.
sidebar:
  order: 6
---

Certains clics font plus que changer la page : ils ouvrent un nouvel onglet, téléchargent un fichier ou affichent une boîte de dialogue du navigateur. Cette page montre comment dire à Allgreen à quoi s’attendre.

## Ce que fait le clic

Chaque étape **Cliquer** a un réglage appelé **Ce que fait le clic** :

- **Rien de plus** : le cas habituel.
- **Ouvre un nouvel onglet (les étapes suivantes s’y passent)** : pour un lien qui s’ouvre dans un nouvel onglet ou une nouvelle fenêtre.
- **Télécharge un fichier** : pour un bouton ou un lien qui télécharge quelque chose.

### Un clic qui ouvre un nouvel onglet

Choisissez **Ouvre un nouvel onglet (les étapes suivantes s’y passent)**. Allgreen attend le nouvel onglet, et **toutes les étapes suivantes s’y passent**. L’étape se lit, par exemple : Cliquer sur le lien « Conditions », qui ouvre un nouvel onglet.

Si aucun onglet ne s’ouvre, l’étape échoue avec « Le clic n’a pas ouvert de nouvel onglet. »

:::tip
**Créer en naviguant** règle cela pour vous quand votre clic ouvre un onglet. Seuls le premier onglet et un onglet qu’un clic a ouvert sont suivis : ce que vous faites dans tout autre onglet n’est pas enregistré.
:::

### Revenir au premier onglet

Quand vous avez fini dans le nouvel onglet, ajoutez l’étape **Revenir au premier onglet**. Les étapes suivantes se passent de nouveau dans l’onglet où le plan a commencé. Le nouvel onglet reste ouvert.

### Un clic qui télécharge un fichier

Choisissez **Télécharge un fichier**. Vous pouvez aussi remplir **Son nom contient (facultatif)**, par exemple `facture` ou `.pdf`, pour vérifier le nom du fichier. L’étape se lit, par exemple : Cliquer sur le bouton « Télécharger » et télécharger un fichier dont le nom contient « .pdf ».

- Si rien n’est téléchargé, l’étape échoue avec « Le clic n’a pas téléchargé de fichier. »
- Si le nom ne correspond pas, elle échoue avec un message qui donne le vrai nom.

Le fichier téléchargé est **gardé dans le rapport** : ouvrez l’exécution et regardez sous **Captures et fichiers téléchargés**, où chaque fichier indique sur quel navigateur et quel appareil il a été téléchargé.

## Boîtes de dialogue du navigateur

Une boîte de dialogue du navigateur est la petite fenêtre qu’un site ouvre avec `alert`, `confirm` ou `prompt` : « Êtes-vous sûr ? », « Entrez votre nom », « Enregistré ! ». Elle ne fait pas partie de la page, vous ne pouvez donc pas cliquer dessus comme sur un bouton.

### Répondre à la prochaine boîte de dialogue

Ajoutez l’étape **Répondre à la prochaine boîte de dialogue** **avant** le clic qui l’affiche. Choisissez la **Réponse** :

- **Accepter (OK)**, et si la boîte de dialogue pose une question, le **Texte à saisir (facultatif)**.
- **Refuser (Annuler)**.

L’étape se lit, par exemple : À la prochaine boîte de dialogue, accepter en répondant « Paris ».

:::note
Une boîte de dialogue à laquelle vous n’avez pas répondu est refusée, comme si quelqu’un avait cliqué sur Annuler. Donc si le plan doit cliquer sur OK, placez **Répondre à la prochaine boîte de dialogue** avant le clic.
:::

### Vérifier le message de la boîte de dialogue

Pour vérifier ce qu’a dit la boîte de dialogue, ajoutez une vérification après elle : **Vérifier la page**, puis **sa dernière boîte de dialogue** dans **Ce qu’on vérifie**. Remplissez **Son message contient** avec une partie du message. L’étape se lit : Vérifier que le message de la dernière boîte de dialogue contient « Êtes-vous sûr ».

Si aucune boîte de dialogue ne s’est affichée, ou si son message était différent, l’étape échoue et dit ce qu’affichait la boîte de dialogue.

## Cadres intégrés

Certaines parties d’une page viennent d’un autre site et se trouvent dans un cadre à l’intérieur de la page : un formulaire de paiement, une carte, une vidéo, une fenêtre de discussion. Pour agir sur un élément qui s’y trouve, ouvrez le réglage **Où est-il ?** de l’élément et choisissez **Dans un cadre intégré, par son titre** ou **Dans un cadre intégré, par sa position**.

Le [guide sur les éléments](/allgreen/fr/write/elements/#où-est-il-cadres-intégrés) explique comment reconnaître les éléments, cadres compris.

:::note[Sous le capot]
Un clic qui ouvre un nouvel onglet attend [`context.waitForEvent('page')`](https://playwright.dev/docs/api/class-browsercontext#browser-context-wait-for-event) (voir [Pages](https://playwright.dev/docs/pages)) ; un clic qui télécharge attend [`page.waitForEvent('download')`](https://playwright.dev/docs/api/class-page#page-wait-for-event) (voir [Downloads](https://playwright.dev/docs/downloads)). Les boîtes de dialogue reçoivent leur réponse depuis l’[événement `dialog`](https://playwright.dev/docs/api/class-browsercontext#browser-context-event-dialog) du contexte (voir [Dialogs](https://playwright.dev/docs/dialogs)). Les cadres intégrés utilisent [`contentFrame`](https://playwright.dev/docs/api/class-locator#locator-content-frame) (voir [Frames](https://playwright.dev/docs/frames)).
:::
