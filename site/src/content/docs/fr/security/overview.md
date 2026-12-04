---
title: Sécurité et confidentialité en bref
description: Ce qu’Allgreen garde sur votre ordinateur, ce qui en sort et quand. Pas de compte, pas de pistage.
sidebar:
  order: 1
---

Allgreen fonctionne sur votre ordinateur. Il n’y a ni compte Allgreen, ni serveur Allgreen, ni cloud. Vos plans, vos secrets et vos rapports restent chez vous.

## Ce qui reste sur votre ordinateur

- **Vos plans et les réglages du projet :** des fichiers dans le dossier `allgreen/` de votre projet.
- **Vos secrets :** dans le trousseau de votre ordinateur avec l’application de bureau, ou dans un fichier privé de votre projet en ligne de commande. Voir [Secrets](/allgreen/fr/security/secrets/).
- **Vos exécutions :** rapports, captures, vidéos et traces. Avec l’application de bureau, elles sont gardées dans le dossier de données de l’application ; en ligne de commande, dans `.allgreen/runs/` dans votre dossier de projet.
- **L’application elle-même :** sa fenêtre ne parle qu’à son propre serveur local, sur votre ordinateur. Voir [Le serveur local](/allgreen/fr/security/local-server/).

## Ce qui sort de votre ordinateur, et quand

Seules quatre choses atteignent internet, et seulement quand vous vous en servez :

1. **Le site que vous testez.** Quand un plan s’exécute, ou quand vous créez un plan en naviguant, un vrai navigateur visite votre site, comme vous le feriez. Il charge aussi tout ce que votre site charge ailleurs (polices, cartes, formulaires de paiement…).
2. **Le téléchargement des navigateurs.** Quand vous installez les navigateurs (la page **Navigateurs** de l’application, ou `allgreen install-browsers`), Playwright télécharge Chromium, Firefox, WebKit et l’outil qui enregistre les vidéos. En ligne de commande, `npx allgreen` télécharge aussi Allgreen depuis npm.
3. **L’IA, si vous en connectez une.** Ce que lit l’IA (plans, résultats, captures) part chez son fournisseur. Rien n’y part si vous ne connectez pas d’IA. Voir [Ce que voit l’IA](/allgreen/fr/ai/what-the-ai-sees/).
4. **La recherche d’une nouvelle version, dans l’application de bureau.** À son ouverture, l’application demande à GitHub quelle est la dernière version d’Allgreen, et vous prévient si elle est plus récente que la vôtre. Elle n’envoie rien sur vous ni sur vos projets.

Un lien sur lequel vous cliquez dans Allgreen, par exemple vers cette documentation, s’ouvre dans votre navigateur habituel.

## Pas de pistage

:::note
Allgreen n’a ni télémétrie, ni mesure d’audience, ni envoi de rapports de plantage. En dehors de la recherche d’une nouvelle version par l’application de bureau à son ouverture, il ne demande rien à personne. Les icônes et l’interface de l’application font partie de l’application : rien n’est récupéré pour afficher une page.
:::

## Les frontières de confiance

- **Le serveur local** ne répond qu’aux pages de l’application, sur cet ordinateur. Voir [Le serveur local](/allgreen/fr/security/local-server/).
- **Les secrets** n’apparaissent jamais dans les plans, les rapports ou les messages. Voir [Secrets](/allgreen/fr/security/secrets/).
- **L’IA** n’atteint que les projets que vous lui avez donnés, et ne lit jamais la valeur d’un secret. Voir [Ce que voit l’IA](/allgreen/fr/ai/what-the-ai-sees/).

Vous avez trouvé un problème ? Voir [Signaler un problème de sécurité](/allgreen/fr/security/report-a-problem/).
