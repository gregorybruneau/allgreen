---
title: "Questions et problèmes"
description: "Réponses aux problèmes courants, où Allgreen garde vos fichiers, et comment signaler un problème."
sidebar:
  order: 1
---

## « Des navigateurs ne sont pas installés »

Allgreen exécute vos plans dans ses propres copies de Chromium, Firefox et WebKit, téléchargées une fois (environ 500 Mo).

- **Dans l’application de bureau :** ouvrez **Navigateurs** dans la barre latérale. Si un téléchargement a échoué, la page dit pourquoi (pas d’internet, un disque plein, un antivirus qui le bloque…) ; réglez cela et cliquez sur **Réessayer**.
- **En ligne de commande :** lancez `npx allgreen install-browsers`. Sous Linux, lancez aussi `npx playwright install-deps` une fois, pour les bibliothèques du système dont les navigateurs ont besoin.

## « Le site est injoignable »

Le navigateur n’a pas pu ouvrir votre site. Vérifiez que :

- l’**Adresse du site** dans **Réglages du projet** est la bonne, avec `http://` ou `https://` ;
- le site tourne. Un site sur votre propre ordinateur (`http://localhost:…`) doit être démarré avant l’exécution ;
- vous pouvez l’ouvrir vous-même dans un navigateur, depuis cet ordinateur (certains sites de test demandent un VPN).

Si le site demande un mot de passe dans une fenêtre du navigateur avant d’afficher quoi que ce soit, voir [un site qui demande d’abord un mot de passe](/allgreen/fr/guides/secrets-and-sign-in/#un-site-qui-demande-dabord-un-mot-de-passe).

## « Aucun élément ne correspond »

Allgreen n’a pas trouvé l’élément que décrit l’étape. Regardez la capture de l’échec :

- L’élément est-il là ? Sinon, la page n’est peut-être pas encore prête, ou le plan est allé ailleurs. Vérifiez les étapes d’avant.
- Le texte est-il le même ? L’orthographe, les majuscules et les espaces comptent quand **Texte exact uniquement** est coché.
- Est-ce le bon type ? Un lien « Acheter » n’est pas un bouton « Acheter ».

La correction la plus simple est souvent **Choisir dans la page** : cliquez sur l’élément dans la fenêtre qui s’ouvre, et Allgreen remplit les champs pour vous.

## « Plusieurs éléments correspondent »

Allgreen a trouvé plus d’un élément et ne devinera pas lequel vous voulez. Dites lequel :

- **Lequel** : 1 pour le premier, 2 pour le deuxième ;
- **Le dernier** ;
- **Qui contient le texte** : parmi plusieurs lignes ou cartes, celle qui a ce texte ;
- **Chercher seulement dans une zone** : par exemple, le bouton « Ajouter au panier » dans la carte « Produit B ».

## Une étape est trop lente

Une étape attend son élément pendant la durée de **Patience** (par défaut 10 secondes pour une action et 5 pour une vérification). Si votre site est lent, augmentez **Patience (secondes)** dans **Réglages du projet**, sous **Exécution**.

Si une étape attend quelque chose de précis (un indicateur de chargement qui disparaît, des résultats qui se chargent), ajoutez **Attendre que…** avant elle. Évitez **Attendre un moment** : une pause fixe est soit trop courte, soit perdue.

## Un plan ne réussit que parfois

Le rapport affiche **Réussi, instable** quand un plan a échoué, puis réussi à une nouvelle tentative. Voir [les résultats instables](/allgreen/fr/guides/running/#résultats-instables). Pour tester une correction, ouvrez le plan, cliquez sur **Lancer autrement…**, choisissez **Le répéter** et lancez-le 10 fois.

## Windows : chemins de fichiers et dossiers longs

- Quand Allgreen demande un **Chemin du dossier**, donnez le chemin complet avec sa lettre de lecteur, comme `C:\Sites\shop`.
- Les noms de plans et de fichiers doivent marcher sur tous les systèmes : pas de `< > : " | ? *`, pas de nom qui se termine par un point ou une espace, et pas de noms réservés de Windows comme `CON` ou `NUL`. Les noms qui ne diffèrent que par les majuscules (`CV.pdf` et `cv.pdf`) comptent comme le même fichier.
- L’Explorateur Windows ne peut pas sélectionner un fichier dont le chemin complet fait 260 caractères ou plus. Quand vous montrez une telle capture dans son dossier, Allgreen ouvre le dossier à la place. Pour éviter les chemins longs, gardez vos projets dans un dossier court, comme `C:\Tests\shop`.

## Où sont gardés mes fichiers ?

**Vos plans** sont toujours dans le dossier de votre projet, dans `allgreen/` (voir [le dossier du projet](/allgreen/fr/reference/project-settings/#le-dossier-du-projet)).

**Avec l’application de bureau :**

- les secrets sont dans le trousseau de votre ordinateur ;
- les exécutions (rapports, captures, vidéos, traces), les navigateurs et le journal de l’application sont dans son dossier de données : `~/Library/Application Support/Allgreen` sous macOS, `%LOCALAPPDATA%\Allgreen\data` sous Windows.

**En ligne de commande :**

- les secrets sont dans `allgreen/secrets.local.json` ;
- les exécutions sont dans `.allgreen/runs/`, à côté de `allgreen/`. Supprimez les anciens dossiers d’exécution pour libérer de la place.

Si le dossier de votre projet est synchronisé (iCloud, Dropbox, OneDrive…), vos plans sont synchronisés aussi. Les exécutions et les secrets restent sur chaque ordinateur. Si deux ordinateurs changent le même plan, vous pouvez voir une copie de conflit sur la page Plans : ouvrez-la pour comparer, puis supprimez celle que vous ne voulez pas.

## Langues

Allgreen parle anglais, français, allemand, espagnol et italien : l’interface, les phrases des étapes et les messages d’échec. Changez-la avec le menu **Langue** dans la barre latérale, ou avec `--lang` en ligne de commande.

L’allemand, l’espagnol et l’italien ont été écrits par une machine et attendent une relecture par des personnes dont c’est la langue maternelle. Si quelque chose sonne bizarrement, les corrections sont bienvenues : [ouvrez une issue](https://github.com/gregorybruneau/allgreen/issues).

## Signaler un problème

Ouvrez une issue sur [GitHub](https://github.com/gregorybruneau/allgreen/issues). Dites ce que vous avez fait, ce que vous attendiez et ce qui s’est passé, et ajoutez le message et la capture de l’échec s’il y en a.

:::caution
Ne joignez jamais une trace, le dossier `.allgreen/` ou `secrets.local.json` : ils peuvent contenir vos mots de passe. Vérifiez une capture avant de la partager.
:::
