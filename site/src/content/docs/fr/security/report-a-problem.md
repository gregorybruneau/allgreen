---
title: Signaler un problème de sécurité
description: Comment signaler une faille en privé, quelles versions sont concernées, et comment l’application de bureau est signée aujourd’hui.
sidebar:
  order: 4
---

## Signaler une faille

Merci de ne pas ouvrir de ticket public pour un problème de sécurité. Utilisez le bouton **Report a vulnerability** de GitHub, dans l’[onglet Security du dépôt](https://github.com/gregorybruneau/allgreen/security), pour envoyer un signalement privé.

Dites ce que vous avez fait, ce qui s’est passé et ce que vous attendiez. Les étapes pour reproduire le problème sont ce qui aide le plus.

## Ce qui est concerné

La politique de sécurité nomme trois domaines :

- **Le serveur local** (`allgreen ui`, et celui de l’application de bureau) : il ne doit répondre qu’à la page qu’il a ouverte, sur cet ordinateur. Voir [Le serveur local](/allgreen/fr/security/local-server/).
- **Les secrets :** leur valeur ne doit jamais atteindre les rapports, la sortie de la ligne de commande ni les tests exportés. Voir [Comment les secrets sont gardés](/allgreen/fr/security/secrets/).
- **La connexion de l’IA** (`allgreen mcp`) : elle ne doit ni lire ni écrire en dehors des projets qui lui ont été donnés. Voir [Ce que voit l’IA](/allgreen/fr/ai/what-the-ai-sees/).

## Versions prises en charge

Seule la dernière version est prise en charge : une correction arrive dans une nouvelle version, pas dans une ancienne.

Chaque version est publiée sur npm depuis le workflow GitHub du projet avec la provenance npm, qui vous permet de vérifier qu’elle a été construite à partir de ce dépôt. Les installateurs de l’application de bureau sont joints à la [version GitHub](https://github.com/gregorybruneau/allgreen/releases) du même numéro.

## Comment le projet se vérifie lui-même

- Chaque modification est vérifiée par des tests automatiques, et les dépendances livrées avec Allgreen sont contrôlées contre les failles connues de gravité élevée (`pnpm audit`).
- Dependabot propose des mises à jour des dépendances chaque semaine.
- La construction de l’application de bureau télécharge Node et le vérifie avec une empreinte SHA-256 fixe : une différence arrête la construction.

## La signature de l’application de bureau aujourd’hui

:::caution[Pas encore signée pour la distribution]
- **macOS :** l’application est signée « ad hoc », sans certificat de développeur, et n’est pas notarisée par Apple. Elle n’est pas encore prête à être distribuée : macOS peut refuser de l’ouvrir, ou vous avertir.
- **Windows :** le programme d’installation n’est pas signé. Windows peut vous avertir que l’éditeur est inconnu.
:::

- **D’où viennent les versions construites :** l’application de bureau est construite par le workflow GitHub du projet, qui garde le programme d’installation Windows comme fichier de construction pendant 14 jours. Rien n’est publié comme version officielle.

Ne récupérez l’application que depuis le dépôt GitHub du projet lui-même.
