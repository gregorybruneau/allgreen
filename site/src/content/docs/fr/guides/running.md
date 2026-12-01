---
title: "Lancer vos plans"
description: "Choisissez navigateurs et appareils, lancez tous les plans ou un seul, regardez une exécution, répétez un plan, et lisez l’historique des exécutions."
sidebar:
  order: 9
---

Une exécution joue vos plans dans de vrais navigateurs, sur votre ordinateur, et vous donne un rapport en mots simples.

## Navigateurs et appareils

Dans **Réglages du projet**, choisissez :

- **Navigateurs** : Chromium (le moteur de Chrome et d’Edge), Firefox et WebKit (le moteur sur lequel Safari est construit). Choisissez-en au moins un.
- **Appareils** : **Ordinateur** (une fenêtre d’ordinateur) et tout téléphone ou tablette que Playwright connaît, comme l’iPhone 15 ou le Pixel 7. Choisissez-en au moins un.

Chaque plan s’exécute sur **chaque navigateur avec chaque appareil**. Trois navigateurs et deux appareils donnent six résultats par plan.

:::note
Les téléphones et les tablettes sont **émulés** : Allgreen donne au navigateur la taille d’écran, le tactile et l’identité du téléphone. C’est proche d’un vrai téléphone, mais ce n’en est pas un. De même, WebKit n’est pas le vrai Safari. Firefox ne sait pas émuler les téléphones : ces résultats affichent **N/A**.
:::

## Lancer tous les plans, ou un seul

- **Tous :** sur la page **Plans**, cliquez sur **Lancer tout**.
- **Un seul :** sur la page **Plans**, cliquez sur le bouton de lancement de sa ligne. Ou ouvrez le plan et cliquez sur **Lancer ce plan**.

Si le projet a un plan de connexion, il s’exécute toujours en premier, même quand vous ne lancez qu’un plan (voir [Secrets et connexion](/allgreen/fr/guides/secrets-and-sign-in/)).

Le rapport s’ouvre et se met à jour tout seul pendant que les plans s’exécutent. Vous pouvez **Arrêter l’exécution** à tout moment. Une seule exécution à la fois.

![Un rapport où chaque plan a réussi](../../../../assets/screens/fr/report-pass.png)

Le rapport a une ligne par plan et une colonne par navigateur et appareil. Chaque résultat indique **Réussi**, **Échec**, **Réussi, instable**, **Non lancé** ou **N/A**. Cliquez sur un résultat en échec pour voir l’étape en échec, une capture de la page à ce moment, la vidéo de l’essai en échec et la trace (pour un développeur). De là, vous pouvez **Relancer ce plan**, et depuis le rapport **Relancer les plans en échec**.

En ligne de commande, `allgreen run` fait la même chose : voir la [référence de la ligne de commande](/allgreen/fr/reference/cli/).

## Lancer autrement…

Dans l’éditeur de plan, **Lancer autrement…** propose deux autres façons de lancer le plan ouvert.

### Le regarder dans une fenêtre de navigateur

Choisissez **Le regarder dans une fenêtre de navigateur**, puis un **Navigateur** et un **Appareil**. Le plan s’exécute dans une fenêtre que vous voyez, au ralenti, sur ce seul navigateur et appareil, sans nouvelle tentative. Utile pour comprendre ce que fait vraiment un plan.

Activez **Pas à pas** pour qu’il s’arrête avant chaque étape. Le rapport affiche l’étape qui va s’exécuter ; cliquez sur **Continuer** pour la jouer, ou sur **Tout jouer** pour laisser filer la suite. La fenêtre du navigateur vous attend aussi longtemps que vous voulez.

### Le répéter

Choisissez **Le répéter** et **Combien de fois** (de 2 à 10). Le plan s’exécute autant de fois sur chaque navigateur et appareil, sans nouvelle tentative, pour que vous voyiez s’il réussit toujours ou seulement parfois.

## Réglages d’exécution

Dans **Réglages du projet**, sous **Exécution** :

| Réglage | Ce qu’il fait | Par défaut |
| --- | --- | --- |
| **Nouvelles tentatives après un échec** | Un plan qui échoue est relancé autant de fois (0, 1 ou 2). Si une nouvelle tentative réussit, le plan compte comme **Réussi, instable**. | 1 |
| **Patience (secondes)** | Combien de temps une étape attend un élément ou une vérification avant d’échouer, de 1 à 60. | **Par défaut** : 10 secondes pour une action, 5 pour une vérification |
| **S’arrêter après ce nombre d’échecs** | L’exécution s’arrête dès que ce nombre de résultats (un plan sur un navigateur et un appareil) a échoué. | Vide : l’exécution va jusqu’au bout |

:::tip
Augmentez la **Patience** si votre site est lent, par exemple un serveur de test. N’ajoutez pas plutôt des étapes **Attendre un moment** : chaque étape attend déjà que la page soit prête.
:::

## Résultats instables

Un plan qui a échoué une fois, puis réussi à une nouvelle tentative, affiche **Réussi, instable**. Il marche, mais pas de façon fiable. Le rapport les compte : « 1 plan n’a réussi qu’au second essai ».

Causes fréquentes :

- Le site est parfois lent. Augmentez la **Patience**.
- Une étape agit trop tôt, avant que la page soit prête. Ajoutez **Attendre que…** un élément apparaisse, avant cette étape.
- Une étape désigne un élément de façon trop vague, et en attrape parfois un autre. Rendez-la plus précise.

Pour vérifier une correction, utilisez **Lancer autrement…**, puis **Le répéter**, 10 fois.

## Historique des exécutions

La page **Exécutions** liste chaque exécution, la plus récente en premier : **Tout est vert**, **En échec**, **En cours** ou **Interrompue** (une exécution arrêtée avant la fin, par exemple parce qu’Allgreen a été fermé). Cliquez sur une exécution pour ouvrir son rapport.

La page Plans montre aussi, pour chaque plan, quand il a réussi ou échoué pour la dernière fois.

Chaque exécution est gardée avec ses captures, ses vidéos et ses fichiers téléchargés. En ligne de commande, les exécutions sont gardées dans `.allgreen/runs/` dans le dossier de votre projet : supprimez les anciens dossiers d’exécution pour libérer de la place. Voir [où sont gardés les fichiers](/allgreen/fr/help/faq/#où-sont-gardés-mes-fichiers).
