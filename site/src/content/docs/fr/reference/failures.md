---
title: Messages d’échec
description: Chaque message qu’une étape en échec peut afficher, ce qu’il veut dire et que faire.
sidebar:
  order: 2
---

Quand un plan échoue, son détail nomme l’étape en échec et dit pourquoi, avec une capture de la page à ce moment. Voici chaque message, ce qu’il veut dire et que faire.

![Le détail d’un plan en échec](../../../../assets/screens/fr/report-fail.png)

Sous **Premières lignes de l’erreur**, le détail montre aussi le message de Playwright lui-même, pour un développeur.

## Trouver l’élément

| Message | Ce qu’il veut dire | Que faire |
| --- | --- | --- |
| Aucun élément ne correspond : vérifiez son texte ou son type d’élément sur la page. | Allgreen n’a rien trouvé qui corresponde à la description de l’élément, dans le temps de patience. | Comparez l’étape avec la capture : le texte s’écrit peut-être autrement, ou l’élément est d’un autre type (un lien, pas un bouton). Essayez **Choisir dans la page** pour le décrire en cliquant dessus. Si l’élément apparaît tard, augmentez la **Patience** ou ajoutez **Attendre que…**. |
| 3 éléments correspondent : précisez lequel (sa position, ou la zone où il se trouve). | Plusieurs éléments correspondent à la description, et Allgreen ne devine pas. | Précisez : **Lequel** (1 pour le premier), **Le dernier**, **Qui contient le texte**, ou **Chercher seulement dans une zone**. |
| Le code de l’élément dans la page n’est pas valide : vérifiez-le, ou reconnaissez l’élément autrement. | L’élément est reconnu par **Son code dans la page (avancé)**, et ce code n’est pas écrit correctement. | Corrigez-le, ou choisissez une autre façon dans **Le reconnaître à**. |

## Vérifications

| Message | Ce qu’il veut dire |
| --- | --- |
| « Commande confirmée » n’est pas affiché sur la page. | La vérification **est affiché** : l’élément n’est pas visible. |
| « Erreur » est toujours affiché sur la page. | La vérification **n’est pas affiché** : l’élément est toujours visible. |
| L’adresse de la page était /panier : elle ne contient pas /merci. | La vérification de l’adresse de la page a échoué. Le message dit où le navigateur était vraiment. |
| Le titre de la page était « Panier » : il ne contient pas « Paiement ». | La vérification du titre de la page a échoué. |
| La dernière boîte de dialogue disait « Enregistré » : cela ne contient pas « Êtes-vous sûr ». | La vérification de la boîte de dialogue a échoué. |
| Aucune boîte de dialogue ne s’est affichée, donc aucune ne disait « Êtes-vous sûr ». | La vérification attendait une boîte de dialogue, mais aucune ne s’est affichée. |
| Le champ contient « 75002 » au lieu de « 75001 ». | La vérification **Vérifier un champ** : la valeur est différente. |
| « Total » affiche « 40 € » : il ne contient pas « 42 € ». | La vérification **contient un texte**. |
| « Total » affiche « 40 € » au lieu de « 42 € ». | La même, avec **Exactement ce texte**. |
| « Total » contient toujours « 42 € ». | L’inverse de **contient un texte**. |
| 2 éléments correspondent à « Produit » au lieu de 3. | La vérification **combien il y en a**. |
| Exactement 3 éléments correspondent à « Produit ». | L’inverse de **combien il y en a**. |
| « Accueil » a l’attribut « href » à « /en » au lieu de « / ». | La vérification **a un attribut**. |
| « Accueil » a toujours l’attribut « href » à « / ». | L’inverse de **a un attribut**. |
| « Payer » n’est pas activé. / « Payer » est toujours activé. | **est activé**, ou son inverse. La même forme sert pour désactivé, coché, modifiable, vide, dans la page et à l’écran sans défiler. |
| « E-mail » n’a pas le focus. / « E-mail » a toujours le focus. | **a le focus**, ou son inverse. |
| La vérification n’est pas passée : la page n’est pas dans l’état attendu. | Une vérification a échoué, et Allgreen n’a pas pu en dire plus. |

**Que faire :** regardez la capture. Si le site a tort, vous avez trouvé un bug : c’est à cela que sert le plan. Si le site a raison et que le plan n’est plus à jour, corrigez l’étape (cliquez sur **Modifier l’étape** dans l’échec pour l’ouvrir). Si la page n’était simplement pas encore prête, augmentez la **Patience**.

## Même apparence

| Message | Ce qu’il veut dire | Que faire |
| --- | --- | --- |
| L’apparence a changé : 4,2 % de la zone est différente. | La page ou l’élément ne ressemble pas à sa référence. | Comparez **Référence**, **Obtenu** et **Différences**. Si le changement est voulu, cliquez sur **Accepter la nouvelle apparence**. Sinon, c’est un bug. Si une petite partie qui bouge en est la cause, ajoutez une **Zone à ignorer**, ou rendez l’**Exigence** plus souple. |
| La page n’a pas cessé de bouger : ajoutez les zones qui changent aux zones à ignorer. | Allgreen n’a pas pu obtenir deux images identiques d’affilée : quelque chose bouge (une animation, un carrousel, une horloge). | Ajoutez les parties qui bougent comme **Zones à ignorer**. |
| La taille n’est plus la même : 1440×1200 au lieu de 1440×900. | L’image n’a pas la même taille que la référence, par exemple parce que la page s’est allongée. | Si c’est attendu, acceptez la nouvelle apparence. |

## Onglets, téléchargements et la page

| Message | Ce qu’il veut dire | Que faire |
| --- | --- | --- |
| Le clic n’a pas ouvert de nouvel onglet. | Le clic est réglé sur **Ouvre un nouvel onglet**, mais aucun ne s’est ouvert. | Vérifiez que le lien ouvre vraiment un nouvel onglet, ou réglez **Ce que fait le clic** sur **Rien de plus**. |
| Le clic n’a pas téléchargé de fichier. | Le clic est réglé sur **Télécharge un fichier**, mais rien n’a été téléchargé. | Vérifiez l’élément, ou le réglage du clic. |
| Le fichier téléchargé s’appelle « rapport.csv », sans « .pdf » dans son nom. | Un fichier a été téléchargé, mais son nom ne contient pas ce que vous avez demandé. | Corrigez **Son nom contient**, ou signalez le mauvais fichier. |
| La page a eu une erreur : « … ». | **Échouer quand la page a une erreur** est activé, et le code de la page a eu une erreur pendant cette étape. | Montrez le message à un développeur. Si l’erreur est sans conséquence, désactivez le réglage (voir [Bannières et imprévus](/allgreen/fr/run/surprises/)). |

## Le site et le temps

| Message | Ce qu’il veut dire | Que faire |
| --- | --- | --- |
| Le site est injoignable à https://… : vérifiez qu’il tourne et que l’adresse est la bonne. | Le navigateur n’a pas pu ouvrir le site. | Vérifiez que le site tourne et que l’**Adresse du site** dans Réglages du projet est la bonne. Un serveur de test sur votre ordinateur doit être démarré avant l’exécution. |
| Microsoft Edge n’est pas installé sur cet ordinateur : installez-le, ou choisissez Chromium dans les réglages du projet. | **Les plans Chromium tournent dans** est réglé sur Google Chrome ou Microsoft Edge, et ce navigateur n’est pas installé sur cet ordinateur. | Installez-le, ou remettez **Les plans Chromium tournent dans** sur **Chromium (téléchargé par Allgreen)** dans Réglages du projet (voir [Navigateurs et appareils](/allgreen/fr/reference/project-settings/#navigateurs-et-appareils)). |
| L’étape a pris trop de temps et a été arrêtée. | L’étape, ou le plan entier, a manqué de temps (une page qui n’a jamais fini de charger, par exemple). | Vérifiez la vitesse du site. Augmentez la **Patience**. Évitez les longues étapes **Attendre un moment**. |
| L’élément était toujours affiché à la fin du délai. | Une étape **Attendre que…** attendait qu’un élément disparaisse, et il n’a pas disparu dans le temps donné. | Donnez-lui plus de secondes, ou cherchez pourquoi il reste. |
| L’étape a échoué sur une erreur inattendue (détails ci-dessous). | Quelque chose qu’Allgreen ne reconnaît pas s’est mal passé. | Lisez **Premières lignes de l’erreur**, ou demandez à un développeur. Si cela se reproduit, [signalez-le](/allgreen/fr/help/faq/#signaler-un-problème). |

## Quand l’étape n’est pas nommée

« L’étape en échec n’a pas pu être identifiée. » veut dire que le plan a échoué en dehors de ses étapes, par exemple au démarrage du navigateur. Regardez **Premières lignes de l’erreur**.

Si le plan a changé depuis l’exécution, le détail dit que l’étape « n’y est plus ». Relancez le plan pour voir le résultat actuel.
