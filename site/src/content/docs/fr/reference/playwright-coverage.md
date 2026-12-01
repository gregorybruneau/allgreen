---
title: "Couverture de Playwright"
description: "Quelle part de Playwright Allgreen vous permet d’utiliser sans code, et comment elle est mesurée."
sidebar:
  order: 5
---

Le but d’Allgreen est de permettre aux personnes qui n’écrivent pas de code d’utiliser **tout Playwright**, l’outil de test sur lequel il tourne. Pour savoir où il en est, il tient une liste de chaque possibilité que Playwright offre à qui écrit des tests, et note chacune.

## Comment c’est mesuré

Chaque possibilité de Playwright 1.65 (ses pages, ses éléments, ses vérifications et ses options de test) reçoit l’une de quatre notes :

- **Couvert** : vous pouvez le faire dans Allgreen.
- **Couvert en partie** : vous pouvez en faire une partie.
- **Pas encore** : prévu, pas encore là.
- **Laissé de côté exprès** : de la tuyauterie pour développeurs, ou contraire à la promesse du sans-code. Ces possibilités ne sont pas comptées.

Le score est (couvert + moitié de couvert en partie) ÷ (couvert + couvert en partie + pas encore). Un test automatique vérifie que le résumé correspond à la liste.

## Où il en est

**68 %** de Playwright aujourd’hui : 78 possibilités couvertes, 6 couvertes en partie, 36 pas encore, 20 laissées de côté.

| Domaine | Couverture |
| --- | --- |
| Actions | 100 % |
| Rapports et débogage | 100 % |
| Trouver les éléments | 88 % |
| Exécution | 88 % |
| Navigation | 80 % |
| Pages, onglets, cadres, boîtes de dialogue | 79 % |
| Vérifications | 74 % |
| Écrire des tests | 70 % |
| Sessions et connexion | 33 % |
| Données de test et réutilisation | 33 % |
| Navigateur et appareil | 17 % |
| Réseau et API | 0 % |

## Ce que cela veut dire pour vous

- **Bien couvert :** tout ce que vous faites sur une page (cliquer, taper, choisir, glisser, envoyer un fichier…), trouver les éléments, la plupart des vérifications, les onglets, les boîtes de dialogue, les téléchargements, les cadres, l’exécution et les rapports.
- **Prochainement :** des réglages du navigateur comme la langue, le fuseau horaire, le mode sombre ou la taille de la fenêtre ; plusieurs personnes connectées ; changer ce que répond le réseau ; lancer un plan pour chaque ligne d’un tableau.
- **Laissé de côté :** ce qui n’a de sens qu’en code, comme les mouvements de souris par coordonnées ou les formats de rapport sur mesure. Pour cela, [exportez vos plans](/allgreen/fr/guides/export-ci/) et donnez-les à un développeur.

La liste complète, possibilité par possibilité, avec ce qu’Allgreen offre pour chacune : [docs/playwright-coverage.md sur GitHub](https://github.com/gregorybruneau/allgreen/blob/main/docs/playwright-coverage.md).
