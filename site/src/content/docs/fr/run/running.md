---
title: Lancer vos plans
description: Choisissez navigateurs et appareils, lancez tous les plans ou un seul, regardez une exécution, répétez un plan, et lisez l’historique des exécutions.
sidebar:
  order: 1
---

Une exécution joue vos plans dans de vrais navigateurs, sur votre ordinateur, et vous donne un rapport en langage clair.

## Navigateurs et appareils

Dans **Réglages du projet**, sous **Navigateurs et appareils**, choisissez :

- **Navigateurs** : Chromium (le moteur de Chrome et d’Edge), Firefox et WebKit (le moteur sur lequel Safari est construit). Choisissez-en au moins un.
- **Appareils** : **Ordinateur** (une fenêtre de bureau) et tout téléphone ou tablette que Playwright connaît, comme iPhone 15 ou Pixel 7. Choisissez-en au moins un.

Chaque plan s’exécute sur **chaque navigateur avec chaque appareil**. Trois navigateurs et deux appareils font six résultats par plan.

:::note
Les téléphones et les tablettes sont **émulés** : Allgreen donne au navigateur la taille d’écran, le toucher et l’identité du téléphone. C’est proche d’un vrai téléphone, mais ce n’en est pas un. De même, WebKit n’est pas le vrai Safari. Firefox ne sait pas émuler les téléphones : ces résultats affichent **N/A**.
:::

## Lancer tous les plans, ou un seul

- **Tous :** dans la page **Plans**, cliquez sur **Lancer tout**.
- **Un seul :** dans la page **Plans**, cliquez sur le bouton de lancement sur sa ligne. Ou ouvrez le plan et cliquez sur **Lancer ce plan**.

Si le projet a un plan de connexion, il s’exécute toujours en premier, même quand vous ne lancez qu’un seul plan (voir [Secrets et connexion](/allgreen/fr/write/sign-in-and-secrets/)).

Le rapport s’ouvre et se met à jour tout seul pendant que les plans tournent. Vous pouvez **Arrêter l’exécution** à tout moment. Une seule exécution a lieu à la fois.

Pendant l’exécution, une barre montre combien de résultats sont terminés, et le **Journal** en dessous affiche les dernières étapes dès qu’elles commencent, puis chaque plan réussi ou en échec sur chaque navigateur et appareil. Chaque étape affiche sa durée une fois terminée.

![Un rapport où chaque plan a réussi](../../../../assets/screens/fr/report-pass.png)

Le rapport a une ligne par plan et une colonne par navigateur et appareil. Chaque résultat affiche **Réussi**, **Échec**, **Réussi, instable**, **Non lancé** ou **N/A**. Cliquez sur un résultat en échec pour voir l’étape en échec, une capture de la page à ce moment, la vidéo de l’essai en échec et la trace (pour un développeur). De là, vous pouvez **Relancer ce plan**, et depuis le rapport **Relancer les plans en échec**. Voir [Comprendre un échec](/allgreen/fr/run/understand-a-failure/).

En ligne de commande, `allgreen run` fait la même chose : voir la [référence de la ligne de commande](/allgreen/fr/reference/cli/).

Pour envoyer le résultat d’une exécution à quelqu’un, voir [Partager un rapport](/allgreen/fr/run/share-a-report/).

## Lancer autrement…

Dans l’éditeur de plan, **Lancer autrement…** propose trois autres façons de lancer le plan ouvert.

### Le regarder dans une fenêtre de navigateur

Choisissez **Le regarder dans une fenêtre de navigateur**, puis un **Navigateur** et un **Appareil**. Le plan s’exécute dans une fenêtre que vous voyez, au ralenti, sur ce seul navigateur et cet appareil, sans nouvelle tentative. Utile pour comprendre ce que fait vraiment un plan.

Activez **Pas à pas** pour vous arrêter avant chaque étape. Le rapport montre l’étape sur le point de s’exécuter ; cliquez sur **Continuer** pour la jouer, ou sur **Tout jouer** pour laisser filer la suite. La fenêtre du navigateur vous attend aussi longtemps que vous voulez.

### Le répéter

Choisissez **Le répéter** et **Combien de fois** (de 2 à 10). Le plan s’exécute autant de fois sur chaque navigateur et appareil, sans nouvelle tentative, pour que vous voyiez s’il passe toujours ou seulement parfois.

### Une capture à chaque étape

Choisissez **Pour un rapport à envoyer : une capture à chaque étape**. Le plan est lancé sur chaque navigateur et appareil, un peu plus lentement, avec une capture après chaque étape. Utilisez-le avant d’exporter un rapport : voir [Partager un rapport](/allgreen/fr/run/share-a-report/).

## Réglages d’exécution

Dans **Réglages du projet**, sous **Exécution** :

| Réglage | Ce qu’il fait | Par défaut |
| --- | --- | --- |
| **Nouvelles tentatives après un échec** | Un plan qui échoue est relancé autant de fois (0, 1 ou 2). Si une nouvelle tentative passe, le plan compte comme **Réussi, instable**. | 1 |
| **Patience (secondes)** | Combien de temps une étape attend un élément ou une vérification avant d’échouer, de 1 à 60. | Vide : 10 secondes pour une action, 5 pour une vérification |
| **S’arrêter après ce nombre d’échecs** | L’exécution s’arrête dès que ce nombre de résultats (un plan sur un navigateur et un appareil) ont échoué. | Vide : l’exécution va jusqu’au bout |

:::tip
Augmentez **Patience** si votre site est lent, par exemple un serveur de test. N’ajoutez pas plutôt des étapes **Attendre un moment** : chaque étape attend déjà que la page soit prête.
:::

## Ce que le site voit du visiteur

Pour tester votre site dans une autre langue ou un autre fuseau horaire, ou en mode sombre, remplissez **Ce que le site voit du visiteur** dans **Réglages du projet**. Pour un grand écran d’ordinateur, ou le vrai Google Chrome ou Microsoft Edge, réglez **Taille de l’écran d’ordinateur** ou **Les plans Chromium tournent dans** sous **Navigateurs et appareils**. Ces réglages s’appliquent à chaque plan. Voir [Ce que le site voit du visiteur](/allgreen/fr/reference/project-settings/#ce-que-le-site-voit-du-visiteur).

## Résultats instables

Un plan qui a échoué une fois, puis réussi à une nouvelle tentative, affiche **Réussi, instable**. Il marche, mais pas de façon fiable. Le rapport les compte : « 1 plan n’a réussi qu’au second essai ».

Causes fréquentes :

- Le site est parfois lent. Augmentez **Patience**.
- Une étape agit trop tôt, avant que la page soit prête. Ajoutez avant cette étape **Attendre que…** un élément apparaisse.
- Une étape désigne un élément de façon trop vague, et en attrape parfois un autre. Rendez-la plus précise.

Pour vérifier une correction, utilisez **Lancer autrement…**, puis **Le répéter**, 10 fois.

## Historique des exécutions

La page **Exécutions** liste chaque exécution, la plus récente en premier : **Tout est vert**, **En échec**, **En cours** ou **Interrompue** (une exécution arrêtée avant la fin, par exemple parce qu’Allgreen a été fermé). Cliquez sur une exécution pour ouvrir son rapport.

La page Plans montre aussi, pour chaque plan, quand il a réussi ou échoué pour la dernière fois.

Chaque exécution est gardée avec ses captures, ses vidéos et ses fichiers téléchargés. En ligne de commande, les exécutions sont gardées dans `.allgreen/runs/` dans le dossier de votre projet : supprimez les anciens dossiers d’exécution pour libérer de la place. Voir [où sont gardés les fichiers](/allgreen/fr/help/faq/#où-sont-gardés-mes-fichiers).

:::note[Sous le capot]
Une exécution est [`playwright test`](https://playwright.dev/docs/test-cli) sur votre ordinateur. Chaque paire navigateur et appareil est un [projet](https://playwright.dev/docs/test-projects#configure-projects-for-multiple-browsers) Playwright, qui utilise les [navigateurs](https://playwright.dev/docs/browsers) de Playwright et son [émulation d’appareils](https://playwright.dev/docs/emulation#devices). **Nouvelles tentatives après un échec** est [`retries`](https://playwright.dev/docs/api/class-testconfig#test-config-retries) (voir [Retries](https://playwright.dev/docs/test-retries)), **Patience** règle [`actionTimeout`](https://playwright.dev/docs/api/class-testoptions#test-options-action-timeout) et le [délai d’`expect`](https://playwright.dev/docs/test-timeouts#expect-timeout), **S’arrêter après ce nombre d’échecs** est [`maxFailures`](https://playwright.dev/docs/api/class-testconfig#test-config-max-failures), et **Le répéter** est [`repeatEach`](https://playwright.dev/docs/api/class-testconfig#test-config-repeat-each). **Le regarder dans une fenêtre de navigateur** désactive [`headless`](https://playwright.dev/docs/api/class-testoptions#test-options-headless).
:::
