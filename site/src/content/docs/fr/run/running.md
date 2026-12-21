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

Pour le lire, voir [Lancer et lire le rapport](/allgreen/fr/start/run-and-report/#les-résultats) et [Comprendre un échec](/allgreen/fr/run/understand-a-failure/).

En ligne de commande, `allgreen run` fait la même chose : voir la [référence de la ligne de commande](/allgreen/fr/reference/cli/).

Pour envoyer le résultat d’une exécution à quelqu’un, voir [Partager un rapport](/allgreen/fr/run/share-a-report/).

![Le menu à côté de Lancer tout : une capture à chaque étape, ou filmer chaque plan](../../../../assets/screens/fr/run-all-menu.png)

## Options de lancement…

Dans l’éditeur de plan, **Options de lancement…** propose quatre autres façons de lancer le plan ouvert, et de garder son réseau même quand il réussit.

![La fenêtre Options de lancement, le filmage choisi, Montrer le pointeur coché](../../../../assets/screens/fr/run-options.png)

### Le regarder dans une fenêtre de navigateur

Choisissez **Le regarder dans une fenêtre de navigateur**, puis un **Navigateur** et un **Appareil**. Le plan s’exécute dans une fenêtre que vous voyez, au ralenti, sur ce seul navigateur et cet appareil, sans nouvelle tentative. Utile pour comprendre ce que fait vraiment un plan.

Activez **Pas à pas** pour vous arrêter avant chaque étape. Le rapport montre l’étape sur le point de s’exécuter ; cliquez sur **Continuer** pour la jouer, ou sur **Tout jouer** pour laisser filer la suite. La fenêtre du navigateur vous attend aussi longtemps que vous voulez.

### Le répéter

Choisissez **Le répéter** et **Combien de fois** (de 2 à 10). Le plan s’exécute autant de fois sur chaque navigateur et appareil, sans nouvelle tentative, pour que vous voyiez s’il passe toujours ou seulement parfois.

### Une capture à chaque étape

Choisissez **Pour un rapport à envoyer : une capture à chaque étape**. Le plan est lancé sur chaque navigateur et appareil, un peu plus lentement, avec une capture après chaque étape. Pour tous les plans à la fois, ouvrez le menu à côté de **Lancer tout** dans la page **Plans**. Voir [Partager un rapport](/allgreen/fr/run/share-a-report/).

### Filmer chaque plan, joué comme par une personne

Pour le mouvement (animations, effets au survol, défilement), filmez. Pour le détail d’une page immobile, préférez une capture à chaque étape : une vidéo est compressée, une capture reste plus nette.

Choisissez **Le filmer, joué comme par une personne** pour regarder ensuite que tout s’affiche et bouge comme il faut. Le plan s’exécute sur chaque navigateur et appareil, joué comme par une personne : la page défile en douceur jusqu’à chaque élément, la souris s’y déplace, le texte est tapé lettre par lettre, et chaque étape finit par une pause pour laisser les animations se terminer. C’est plus lent, et il n’y a pas de nouvelle tentative. Pour tous les plans à la fois, ouvrez le menu à côté de **Lancer tout** dans la page **Plans** et choisissez **Filmer chaque plan, joué comme par une personne** (le pointeur est alors montré).

**Montrer le pointeur**, coché par défaut, dessine un point qui suit la souris et grossit à chaque clic. Sur un téléphone ou une tablette, c’est un doigt. Il n’apparaît jamais dans les captures ni dans les comparaisons d’apparence.

Le rapport gagne une partie **Vidéos** : chaque plan sur chaque navigateur et appareil, réussi ou non, à la taille de l’écran. Les vidéos sont plus fluides avec Chromium ; avec Firefox et WebKit, un mouvement rapide peut paraître saccadé. Elles se regardent dans Allgreen, sur la page de l’exécution : le rapport exporté ne les contient pas. **Télécharger la vidéo** en garde une copie à envoyer.

Ce qui est tapé se voit sur les vidéos, lettre par lettre : un champ de mot de passe montre des points, mais un secret tapé dans un champ ordinaire est lisible. Voir [Comment les secrets sont gardés](/allgreen/fr/security/secrets/).

Si le projet a **Réduire les animations** activé, les vidéos ne montreront pas les animations ; Allgreen le dit au lancement.

![La partie Vidéos d’un rapport : un lecteur par navigateur et appareil](../../../../assets/screens/fr/videos.png)

### Le réseau de chaque plan

Un plan qui échoue garde toujours son réseau : chaque requête envoyée par la page et chaque réponse reçue, avec leur contenu et leur durée, dans un fichier `.har`. Dans le détail de l’échec, **Télécharger le fichier réseau (.har)** est à côté de la trace, prêt à joindre à un ticket pour les développeurs, même pour un échec qu’on n’arrive pas à reproduire.

Cochez **Garder aussi le réseau des plans réussis (fichier .har)** pour le garder pour chaque plan, et comparer un échec avec une exécution qui fonctionne. Cela fonctionne avec toutes les façons de lancer ci-dessus : filmez un plan et gardez son réseau, et un ticket a les deux. Pour tous les plans d’un coup, la même case est dans le menu à côté de **Lancer tout** dans la page **Plans** : cochez-la, puis choisissez **Lancer tout** ou une façon du menu.

La partie **Fichiers réseau** du rapport liste tous les fichiers : un **Télécharger le fichier réseau** par plan, navigateur et appareil. Les outils de développement d’un navigateur l’ouvrent (dans Chrome, Firefox ou Edge, l’onglet **Réseau**, puis importer), comme la plupart des outils de ticket et de support. Une page pleine de photos pèse environ 7 Mo par visite, un plan peut donc faire un fichier de quelques dizaines de Mo ; la page **Exécutions** montre la place prise par chaque exécution, et supprime les anciennes. Dans l’app de bureau, chaque téléchargement (une vidéo, un fichier réseau) va dans votre dossier Téléchargements, et un message propose **Afficher dans son dossier**.

:::caution[Un fichier réseau contient ce qui a été envoyé]
Le fichier garde tout ce que la page a envoyé et reçu, y compris ce qui a été tapé dans un formulaire, mots de passe compris, et les cookies de session. Ne le partagez qu’avec une personne de confiance. Voir [Comment les secrets sont gardés](/allgreen/fr/security/secrets/).
:::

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

Un plan qui a échoué une fois, puis réussi à une nouvelle tentative, affiche **Réussi, instable**. Il fonctionne, mais pas de façon fiable. Le rapport les compte : « 1 plan n’a réussi qu’au second essai ».

Causes fréquentes :

- Le site est parfois lent. Augmentez **Patience**.
- Une étape agit trop tôt, avant que la page soit prête. Ajoutez avant cette étape **Attendre que…** un élément apparaisse.
- Une étape désigne un élément de façon trop vague, et en attrape parfois un autre. Rendez-la plus précise.

Pour vérifier une correction, utilisez **Options de lancement…**, puis **Le répéter**, 10 fois.

## Historique des exécutions

La page **Exécutions** liste chaque exécution, la plus récente en premier : **Tout est vert**, **En échec**, **En cours** ou **Interrompue** (une exécution arrêtée avant la fin, par exemple parce qu’Allgreen a été fermé). Cliquez sur une exécution pour ouvrir son rapport.

![La page Exécutions : la place occupée, puis chaque exécution avec son poids et sa corbeille](../../../../assets/screens/fr/runs-list.png)

La page Plans montre aussi, pour chaque plan, quand il a réussi ou échoué pour la dernière fois.

Chaque exécution est gardée avec ses captures, ses vidéos et ses fichiers téléchargés. La page **Exécutions** montre la place que prend chacune : supprimez celles dont vous n’avez plus besoin avec la corbeille à côté. Dans l’application de bureau, **Ouvrir le dossier** les montre dans votre explorateur de fichiers, un dossier par exécution. En ligne de commande, les exécutions sont gardées dans `.allgreen/runs/` dans le dossier de votre projet : supprimez les anciens dossiers d’exécution pour libérer de la place. Voir [où sont gardés les fichiers](/allgreen/fr/help/faq/#où-sont-gardés-mes-fichiers).

Pour les réglages Playwright derrière ces options, voir [Pour les développeurs](/allgreen/fr/teams/for-developers/#réglages-dans-playwright).
