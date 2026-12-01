---
title: Allgreen et les autres outils sans code
description: Allgreen est une couche au-dessus de Playwright, pas un concurrent. Comment il se compare aux autres outils sans code construits sur Playwright, d’après ce que chaque projet dit de lui-même.
sidebar:
  order: 2
---

**Allgreen n’est pas une alternative à Playwright : il est construit dessus.** Chaque plan s’exécute comme un vrai test Playwright, dans les navigateurs de Playwright, et s’exporte en code Playwright ordinaire. Si vous écrivez déjà des tests Playwright, Allgreen ne les remplace pas ; il permet aux personnes autour de vous d’écrire et de lire des tests, elles aussi.

La comparaison juste se fait donc avec les autres outils qui posent une couche sans code au-dessus de Playwright. Chaque ligne ci-dessous vient des pages du projet lui-même ; un « ? » veut dire que ces pages ne le disaient pas, pas que la réponse est non.

## Côte à côte

<div class="compare">

| | Allgreen | WrightTest | Assuremind | INGenious |
| --- | --- | --- | --- | --- |
| Comment on écrit un test | Étapes choisies dans des listes, ou enregistrées dans un navigateur | Sans code (low-code : aussi des étapes API et SQL) | Étapes en anglais courant, transformées en code par un modèle d’IA | IDE « No Code/Low Code » |
| Où il tourne | Votre ordinateur : application de bureau ou ligne de commande, sans compte | Serveur auto-hébergé (Docker Compose), avec des comptes utilisateurs | Votre ordinateur, sans compte ; un fournisseur d’IA (clé dans le cloud ou Ollama en local) pour les étapes qu’il écrit, aucun pour les tests enregistrés | Votre ordinateur : un IDE et une ligne de commande, écrit en Java |
| Navigateurs | Chromium, Firefox, WebKit, et les Chrome ou Edge installés sur l’ordinateur | Chromium cité comme moteur d’exécution ; WebKit installé aussi ; Firefox non mentionné | Chromium, Firefox, WebKit | Chromium par défaut, canaux Chrome et Edge ; Firefox et WebKit non mentionnés |
| Téléphones et tablettes | Tous les appareils qu’émule Playwright, et la taille d’écran d’ordinateur de votre choix | Préréglages (iPhone 15, Pixel 7, iPad, …) | N’importe quel nom d’appareil Playwright (par ex. iPhone 15 Pro, Pixel 7) | Options d’émulation (taille de fenêtre, toucher, mobile, agent utilisateur) |
| Rapport pour un non-développeur | Oui : réussi ou échec par navigateur et appareil, étapes sous forme de phrases, captures d’écran et vidéos | ? (résultats des étapes, captures, traces, un tableau de bord) | ? (dans son Studio : réussi ou échec, étapes, captures, vidéos, différences visuelles, métriques Lighthouse) | ? (rapports HTML et Extent, traces Playwright, vidéos) |
| Export en code Playwright | Oui : un zip depuis l’application, ou `allgreen export` | Oui : `.spec.ts`, ou un projet Playwright en zip | ? (il génère du code Playwright ; export non mentionné) | ? (il tourne sur Playwright pour Java ; export non mentionné) |
| Pilotable par une IA (MCP) | Oui | Oui (serveur MCP local) | ? (il utilise Playwright MCP pour voir la page ; pas de serveur MCP décrit pour d’autres applications) | Oui (serveur MCP) |
| Langues de l’interface | Anglais, français, allemand, espagnol, italien | Anglais et russe, d’autres en packs de langue | ? | ? |
| Licence | MIT | Source disponible (WrightTest Source-Available License v1.0) | Apache-2.0 (paquet npm) | MIT |

</div>

Vérifié le 2026-12-01, à partir de ces sources :

- WrightTest : [README](https://github.com/AlexFilippov-it/wrighttest), [guide utilisateur](https://github.com/AlexFilippov-it/wrighttest/blob/main/docs/user-guide.md) et [LICENSE](https://github.com/AlexFilippov-it/wrighttest/blob/main/LICENSE).
- Assuremind : [site web](https://assuremind.in/), [documentation](https://assuremind.in/documentation) et le [paquet npm](https://www.npmjs.com/package/assuremind) (licence).
- INGenious : [README](https://github.com/ing-bank/INGenious), [configuration des navigateurs](https://ing-bank.github.io/ingenious-doc/browsertesting/config/), [rapports](https://ing-bank.github.io/ingenious-doc/hiddengems/playwrightreporting/), [serveur MCP](https://ing-bank.github.io/ingenious-doc/ai/mcpserver/).

Les projets changent vite. Si une ligne n’est plus à jour, [dites-le-nous](/allgreen/fr/help/faq/#signaler-un-problème).

## Là où les autres sont en avance

- **Un serveur partagé pour une équipe** : WrightTest tourne sur un serveur avec des comptes utilisateurs et un tableau de bord. Allgreen tourne sur l’ordinateur de chacun ; une équipe partage ses plans par le dossier du projet (par exemple dans Git).
- **Écrire à partir d’une phrase** : Assuremind transforme une description en anglais courant en test grâce à un modèle d’IA. Dans Allgreen, vous choisissez chaque étape, ou vous [demandez à une IA connectée](/allgreen/fr/ai/overview/) d’écrire le plan pour vous.
- **Plus de réglages d’émulation** : INGenious cite les canaux Chrome et Edge et des options d’émulation comme le toucher et l’agent utilisateur. Allgreen tourne aussi dans les vrais Chrome ou Edge et règle la langue, le fuseau horaire, le mode sombre et la taille de l’écran d’ordinateur (voir [Réglages du projet](/allgreen/fr/reference/project-settings/)), mais il a moins d’options d’émulation et ne règle pas encore la position (voir [Couverture de Playwright](/allgreen/fr/reference/playwright-coverage/)).

## Les limites d’Allgreen, en toute honnêteté

- « Safari » veut dire WebKit piloté par Playwright, pas le vrai Safari.
- « iPhone » veut dire une émulation dans un navigateur d’ordinateur (taille d’écran, toucher, agent utilisateur), pas un vrai téléphone.
- L’enregistreur fonctionne dans Chromium à la taille Ordinateur, enregistre les actions mais pas les vérifications, et peut manquer une action très rapide juste après le chargement d’une page.
- Allgreen ne couvre pas encore tout ce que Playwright sait faire : [Couverture de Playwright](/allgreen/fr/reference/playwright-coverage/) liste ce qui est couvert et ce qui vient ensuite.
