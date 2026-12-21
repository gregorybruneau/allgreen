---
title: Ce qu’une IA peut faire avec Allgreen
description: Connectez Claude ou une autre app d’IA à Allgreen, et demandez-lui avec vos mots d’écrire des plans, de les lancer et d’expliquer les résultats.
sidebar:
  order: 1
---

Vous pouvez connecter une app d’IA, comme Claude Desktop ou Claude Code, à Allgreen. Vous lui demandez alors les choses avec vos propres mots, et elle fait le travail dans Allgreen à votre place : elle écrit les plans, les lance, lit les rapports et vous dit ce qui a échoué et pourquoi.

Ce n’est pas l’IA qui décide de ce qui a réussi. Vos plans s’exécutent dans de vrais navigateurs, exactement comme quand vous cliquez vous-même sur **Lancer tout**, et c’est le rapport qui dit ce qui a réussi.

## Ce qu’elle peut faire

Une fois connectée, l’IA peut :

- **lister vos projets**, avec leur dossier, leur nom et l’adresse de leur site ;
- **créer un projet**, ou ajouter un dossier qui en contient déjà un (application de bureau uniquement) ;
- **voir les plans d’un projet** et les noms de ses secrets (jamais leur valeur) ;
- **lire un plan**, chaque étape sous forme de phrase ;
- **écrire un plan**, ou en modifier un, et l’enregistrer ;
- **lancer des plans**, tous ou quelques-uns, sur chaque navigateur et appareil du projet ;
- **arrêter une exécution** en cours (application de bureau uniquement) ;
- **lire les résultats** : chaque plan sur chaque navigateur et appareil, réussi ou en échec, l’étape en échec et pourquoi ;
- **regarder les captures** d’une exécution, et la capture prise quand une étape a échoué ;
- **lister les exécutions passées**, les 20 plus récentes ;
- **vous montrer** un projet, un plan ou un rapport dans la fenêtre d’Allgreen (application de bureau uniquement).

Elle ne peut pas supprimer un plan ou un projet, modifier les réglages du projet, lire ou définir la valeur d’un secret, ni installer des navigateurs. Quand elle a besoin de l’une de ces choses, elle vous le demande.

La liste complète, outil par outil, se trouve dans [Les outils de l’IA](/allgreen/fr/ai/tools/).

## Ce que vous pouvez demander

Tapez des demandes comme celles-ci dans votre app d’IA, comme vous le demanderiez à un collègue :

- « Liste mes projets Allgreen. »
- « Écris un plan qui vérifie que le formulaire de contact envoie bien un message. »
- « Ajoute au plan de commande une étape qui vérifie que le total affiche 42,00 €. »
- « Lance tous les plans de mon projet boutique et dis-moi ce qui a échoué. »
- « Pourquoi la dernière exécution a-t-elle échoué ? Montre-moi la capture. »
- « Crée un projet pour https://example.com dans mon dossier Documents, avec un plan qui vérifie que la page d’accueil a un titre. »
- « Le plan de connexion échoue seulement sur Firefox. Lis-le et propose une correction. »
- « Ouvre le rapport de cette exécution dans Allgreen. »

:::tip
Commencez par « Liste mes projets Allgreen ». Si l’IA répond avec vos projets, la connexion fonctionne.
:::

## Comment ça fonctionne

Allgreen donne à l’IA un ensemble d’**outils** par MCP, une façon standard pour les apps d’IA d’utiliser d’autres programmes. Chaque outil fait une seule chose, comme « lire un plan » ou « lancer des plans ». L’IA choisit quel outil utiliser et quand ; c’est Allgreen qui fait le travail.

- **Allgreen garde la main.** Chaque plan écrit par l’IA est vérifié comme un plan que vous écrivez vous-même, et il s’exécute sur votre ordinateur. L’IA n’atteint que les projets que vous lui avez donnés : dans l’application de bureau, les projets de la liste de l’application ; en ligne de commande, les dossiers que vous avez indiqués.
- **Elle n’écrase jamais vos modifications.** Quand l’IA modifie un plan, Allgreen refuse la modification si le plan a changé depuis que l’IA l’a lu. L’IA le relit alors.
- **Dans l’application de bureau, vous voyez ce qu’elle fait.** La fenêtre se recharge quand l’IA enregistre un plan ou qu’une exécution se termine. Quand l’IA vous montre une page, la fenêtre passe au premier plan. Elle ne vous fait pas quitter une page qui a des modifications non enregistrées ou une exécution en cours : elle le dit à l’IA, qui vous indique où regarder.
- **Gardez l’application ouverte.** Avec l’application de bureau, l’IA passe par l’application ouverte. Si l’application est fermée, l’IA reçoit le message « The Allgreen app is not open » (l’application Allgreen n’est pas ouverte) et vous demande de l’ouvrir.

## Connecter votre app d’IA

Choisissez votre app :

- [Claude Desktop](/allgreen/fr/ai/claude-desktop/)
- [Claude Code](/allgreen/fr/ai/claude-code/)
- [Une autre app d’IA](/allgreen/fr/ai/other-apps/)

Avant de commencer, lisez [Ce que voit l’IA](/allgreen/fr/ai/what-the-ai-sees/) : ce que vous laissez lire à l’IA est envoyé à son fournisseur.
