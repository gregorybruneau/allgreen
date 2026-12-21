---
title: Comprendre un échec
description: Lisez un résultat en échec, trouvez ce qui n’a pas marché, et corrigez le plan ou signalez le bug.
sidebar:
  order: 2
---

Un plan en échec est une bonne nouvelle une fois sur deux : il a trouvé un bug. L’autre fois, le site a changé et le plan doit suivre. Le rapport vous donne ce qu’il faut pour savoir lequel des deux.

## Ouvrir le résultat en échec

Dans la grille du rapport, choisissez une case **Échec**. Son détail s’ouvre.

![Le détail d’un plan en échec](../../../../assets/screens/fr/report-fail.png)

De haut en bas, vous voyez :

- **L’étape en échec**, sous forme de phrase : par exemple, Étape 3 : Vérifier que « Livraison offerte » est visible.
- **Pourquoi**, en une phrase : par exemple, « Livraison offerte » n’est pas affiché sur la page. Toutes ces phrases sont listées dans [Messages d’échec](/allgreen/fr/reference/failures/).
- **La page au moment de l’échec** : une capture de la page à ce moment-là. Cliquez dessus pour l’agrandir. Commencez par là : la plupart des échecs sautent aux yeux sur l’image.
- **Vidéo de l’essai en échec** : ce qu’a fait le navigateur, jusqu’à l’échec. Utile quand la page a changé vite (un message apparu puis disparu). **Télécharger la vidéo** en garde une copie.
- **Premières lignes de l’erreur** : le message de Playwright lui-même, pour un développeur.
- **La trace** : un enregistrement complet de l’exécution. **Ouvrir la trace** la rejoue étape par étape, avec la page, les clics et le réseau à chaque instant. **Télécharger la trace** l’enregistre, pour l’envoyer à un développeur.
- **Le fichier réseau**, si l’exécution a enregistré le réseau (voir [Options de lancement](/allgreen/fr/run/running/#enregistrer-aussi-le-réseau)) : **Télécharger le fichier réseau** dans la partie **Fichiers réseau** du rapport, à joindre à un ticket pour un développeur.

Une case qui affiche **Réussi, instable** a échoué une fois, puis réussi à une nouvelle tentative : voir [résultats instables](/allgreen/fr/run/running/#résultats-instables).

:::caution[La trace contient ce qui a été saisi]
La trace contient tout ce qui a été saisi pendant l’exécution, mots de passe compris. Ne la partagez qu’avec une personne de confiance. Les captures et les vidéos montrent aussi ce qui était à l’écran : un champ de mot de passe affiche des points, mais un secret tapé dans un champ ordinaire est lisible.
:::

## Bug, ou plan dépassé ?

Regardez la capture et demandez-vous : est-ce le site qui a tort, ou le plan ?

- **Le site a tort** (un bouton manquant, un prix faux, une page d’erreur) : vous avez trouvé un bug. Envoyez la phrase de l’étape et la capture à la personne qui corrige le site.
- **Le plan est dépassé** (un bouton renommé, une page déplacée) : corrigez l’étape. **Modifier l’étape 3** (avec le numéro de l’étape) l’ouvre directement dans l’éditeur.
- **La page n’était pas encore prête** (la capture montre un indicateur de chargement) : augmentez **Patience** dans **Réglages du projet**, ou ajoutez avant une étape **Attendre que…**.

Puis relancez-le : **Relancer ce plan** depuis le détail, ou **Relancer les plans en échec** en haut du rapport pour relancer une fois chaque plan en échec.

## Les échecs les plus courants

| Ce que dit le détail | Ce que cela veut dire en général | Que faire |
| --- | --- | --- |
| Aucun élément ne correspond : vérifiez son texte ou son type d’élément sur la page. | Le texte a changé, il s’écrit autrement, ou l’élément est d’un autre type (un lien, pas un bouton). | Comparez l’étape avec la capture. Essayez **Choisir dans la page** pour le décrire [en cliquant dessus](/allgreen/fr/write/recording/#choisir-dans-la-page). Il peut aussi être dans un [cadre intégré](/allgreen/fr/write/elements/#où-est-il-cadres-intégrés). |
| 3 éléments correspondent : précisez lequel (sa position, ou la zone où il se trouve). | Plusieurs éléments conviennent, et Allgreen ne devine pas. | Précisez-le : voir [Quand plusieurs éléments correspondent](/allgreen/fr/write/elements/#quand-plusieurs-éléments-correspondent). |
| « Commande confirmée » n’est pas affiché sur la page. | Une vérification a échoué : la page n’est pas dans l’état attendu. | Si la capture montre la bonne page, le texte est peut-être différent. Sinon, c’est sans doute un bug. |
| L’apparence a changé : 4,2 % de la zone est différente. | Une [vérification d’apparence](/allgreen/fr/write/looks/) a trouvé une différence avec sa référence. | Comparez les images. **Accepter la nouvelle apparence** si le changement est voulu. |
| Le site est injoignable à https://… : vérifiez qu’il tourne et que l’adresse est la bonne. | Le navigateur n’a pas pu ouvrir le site. | Démarrez le site, et vérifiez l’**Adresse du site** dans **Réglages du projet**. |
| L’étape a pris trop de temps et a été arrêtée. | Une page n’a jamais fini de se charger, ou le plan a manqué de temps. | Vérifiez la vitesse du site. Augmentez **Patience**. Évitez les longues étapes **Attendre un moment**. |
| La page a eu une erreur : « … ». | **Échouer quand la page a une erreur** est activé, et le code de la page a eu une erreur. | Montrez-la à un développeur (voir [Bannières et imprévus](/allgreen/fr/run/surprises/)). |

[Messages d’échec](/allgreen/fr/reference/failures/) liste tous les messages, avec ce qu’il faut faire.

## Quand un plan échoue sur un seul navigateur

Un plan peut réussir sur Chromium et échouer sur WebKit, ou réussir sur ordinateur et échouer sur téléphone. Comparez les captures des deux cases :

- Sur un téléphone, un menu est souvent caché derrière un bouton « ☰ », et un bouton peut être plus bas dans la page.
- Une différence entre navigateurs peut être un vrai bug pour les personnes qui utilisent ce navigateur.

Pour le voir se produire, utilisez **Options de lancement…**, puis **Le regarder dans une fenêtre de navigateur** sur ce navigateur et cet appareil, avec **Pas à pas** (voir [Lancer vos plans](/allgreen/fr/run/running/#le-regarder-dans-une-fenêtre-de-navigateur)).

:::note[Sous le capot]
Chaque essai en échec garde la [capture](https://playwright.dev/docs/api/class-testoptions#test-options-screenshot), la [vidéo](https://playwright.dev/docs/api/class-testoptions#test-options-video) et la [trace](https://playwright.dev/docs/api/class-testoptions#test-options-trace) de l’échec faites par Playwright (voir [Screenshots](https://playwright.dev/docs/screenshots), [Videos](https://playwright.dev/docs/videos)). **Ouvrir la trace** ouvre le [Trace Viewer](https://playwright.dev/docs/trace-viewer) de Playwright. L’étape en échec est retrouvée grâce au [`test.step`](https://playwright.dev/docs/api/class-test#test-step) où l’échec s’est produit, et « Réussi, instable » est le statut flaky de Playwright après de [nouvelles tentatives](https://playwright.dev/docs/test-retries).
:::
