---
title: Questions et problèmes
description: Des réponses aux problèmes courants, où Allgreen garde vos fichiers, et comment signaler un problème.
sidebar:
  order: 1
---

## « Des navigateurs ne sont pas installés »

Allgreen lance vos plans dans ses propres copies de Chromium, Firefox et WebKit, téléchargées une seule fois (environ 500 Mo).

- **Dans l’application de bureau :** ouvrez **Navigateurs** dans la barre latérale. Si un téléchargement a échoué, elle dit pourquoi (pas d’internet, un disque plein, un antivirus qui le bloque…) ; réglez cela et cliquez sur **Réessayer**.
- **Avec la ligne de commande :** lancez `npx allgreen install-browsers`. Sous Linux, lancez aussi `npx playwright install-deps` une fois, pour les bibliothèques système dont les navigateurs ont besoin.

## « Le site est injoignable »

Le navigateur n’a pas pu ouvrir votre site. Vérifiez que :

- l’**Adresse du site** dans **Réglages du projet** est la bonne, avec `http://` ou `https://` ;
- le site tourne. Un site sur votre propre ordinateur (`http://localhost:…`) doit être démarré avant l’exécution ;
- vous pouvez l’ouvrir vous-même dans un navigateur, depuis cet ordinateur (certains sites de test demandent un VPN).

Si le site demande un mot de passe dans une fenêtre du navigateur avant d’afficher quoi que ce soit, voir [un site qui demande d’abord un mot de passe](/allgreen/fr/write/sign-in-and-secrets/#un-site-qui-demande-dabord-un-mot-de-passe).

## « Aucun élément ne correspond »

Allgreen n’a pas trouvé l’élément que décrit l’étape. Regardez la capture de l’échec :

- L’élément est-il là ? Sinon, la page n’est peut-être pas encore prête, ou le plan est allé ailleurs. Vérifiez les étapes d’avant.
- Le texte est-il le même ? L’orthographe, les majuscules et les espaces comptent quand **Texte exact uniquement** est activé.
- Est-ce le bon type ? Un lien « Acheter » n’est pas un bouton « Acheter ».

La correction la plus simple est souvent **Choisir dans la page** : cliquez sur l’élément dans la fenêtre qui s’ouvre, et Allgreen remplit les champs pour vous.

## « Plusieurs éléments correspondent »

Allgreen a trouvé plus d’un élément et ne devine pas lequel vous voulez dire. Précisez lequel :

- **Lequel** : 1 pour le premier, 2 pour le deuxième ;
- **Le dernier** ;
- **Qui contient le texte** : parmi plusieurs lignes ou cartes, celle qui a ce texte ;
- **Chercher seulement dans une zone** : par exemple, le bouton « Ajouter au panier » dans la carte « Produit B ».

## Une étape est trop lente

Une étape attend son élément jusqu’au temps de **Patience** (par défaut 10 secondes pour une action et 5 pour une vérification). Si votre site est lent, augmentez **Patience (secondes)** dans **Réglages du projet**, sous **Exécution**.

Si une étape attend quelque chose de précis (un indicateur de chargement qui disparaît, des résultats qui se chargent), ajoutez **Attendre que…** avant elle. Évitez **Attendre un moment** : une pause fixe est soit trop courte, soit perdue.

## Un plan ne réussit que parfois

Le rapport affiche **Réussi, instable** quand un plan a échoué, puis réussi à une nouvelle tentative. Voir [les résultats instables](/allgreen/fr/run/running/#résultats-instables). Pour tester une correction, ouvrez le plan, cliquez sur **Options de lancement…**, choisissez **Le répéter** et lancez-le 10 fois.

## Windows : chemins de fichiers et dossiers longs

- Quand Allgreen demande un **Chemin du dossier**, donnez le chemin complet avec sa lettre de lecteur, par exemple `C:\Sites\shop`.
- Les noms de plans et de fichiers doivent fonctionner sur tous les systèmes : pas de `< > : " | ? *`, pas de nom qui finit par un point ou une espace, et pas de noms réservés de Windows comme `CON` ou `NUL`. Les noms qui ne diffèrent que par les majuscules (`CV.pdf` et `cv.pdf`) comptent comme le même fichier.
- L’Explorateur Windows ne sait pas sélectionner un fichier dont le chemin complet fait 260 caractères ou plus. Quand vous affichez une telle capture dans son dossier, Allgreen ouvre le dossier à la place. Pour éviter les chemins longs, gardez vos projets dans un dossier court, comme `C:\Tests\shop`.

## Où sont gardés mes fichiers ?

| Quoi | Application de bureau | Ligne de commande |
| --- | --- | --- |
| **Plans** | `allgreen/`, dans [le dossier du projet](/allgreen/fr/reference/project-settings/#le-dossier-du-projet) | `allgreen/`, dans [le dossier du projet](/allgreen/fr/reference/project-settings/#le-dossier-du-projet) |
| **Secrets** | le trousseau de votre ordinateur | `allgreen/secrets.local.json` |
| **Exécutions** (rapports, captures, vidéos, traces) | le dossier de données de l’application | `.allgreen/runs/`, à côté de `allgreen/` |

Le dossier de données de l’application garde aussi les navigateurs et son journal : `~/Library/Application Support/Allgreen` sous macOS, `%LOCALAPPDATA%\Allgreen\data` sous Windows. Pour libérer de la place, supprimez les anciennes exécutions dans la page Exécutions.

Si le dossier de votre projet est synchronisé (iCloud, Dropbox, OneDrive…), vos plans le sont aussi. Les exécutions et les secrets restent sur chaque ordinateur. Si deux ordinateurs modifient le même plan, une copie de conflit peut apparaître dans la page Plans : ouvrez-la pour comparer, puis supprimez celle dont vous ne voulez pas.

## Allgreen est-il gratuit ?

Oui. C’est un logiciel libre, sous [licence MIT](https://github.com/gregorybruneau/allgreen/blob/main/LICENSE) : gratuit à utiliser, y compris pour des travaux clients. Il tourne sur votre ordinateur, sans compte ni abonnement. L’aide passe par les [issues GitHub](https://github.com/gregorybruneau/allgreen/issues).

## Langues

Allgreen parle anglais, français, allemand, espagnol et italien : l’interface, les phrases des étapes et les messages d’échec. Changez de langue avec le menu **Langue** dans la barre latérale, ou avec `--lang` en ligne de commande.

L’allemand, l’espagnol et l’italien ont été écrits par une machine et attendent une relecture par des locuteurs natifs. Si quelque chose sonne bizarrement, les corrections sont bienvenues : [ouvrez une issue](https://github.com/gregorybruneau/allgreen/issues).

## Signaler un problème

Ouvrez une issue sur [GitHub](https://github.com/gregorybruneau/allgreen/issues). Dites ce que vous avez fait, ce que vous attendiez et ce qui s’est passé, et ajoutez le message et la capture de l’échec s’il y en a un.

:::caution
Ne joignez jamais une trace, le dossier `.allgreen/` ou `secrets.local.json` : ils peuvent contenir vos mots de passe. Vérifiez une capture avant de la partager.
:::
