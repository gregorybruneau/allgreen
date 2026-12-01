---
title: Allgreen et les autres outils
description: Comment Allgreen se compare aux autres outils Playwright sans code et au codegen de Playwright, d’après ce que chaque projet dit de lui-même.
sidebar:
  order: 2
---

Allgreen n’est pas le seul moyen de faire des tests Playwright sans les écrire à la main. Voici comment il se compare aux projets ouverts les plus proches, et à l’enregistreur de Playwright lui-même. Chaque ligne vient des pages du projet lui-même ; un « ? » veut dire que ces pages ne le disaient pas, pas que la réponse est non.

## Le tableau

| Projet | Sans code | En local, sans compte | Navigateurs / appareils | Rapport pour un non-développeur | Export Playwright | Pilotable par une IA (MCP) | Licence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| WrightTest | Oui | Auto-hébergé (Docker Compose) ; a des comptes utilisateurs | Chromium cité comme moteur d’exécution ; préréglages d’appareils (iPhone 15, Pixel 7, iPad, …) | ? (résultats des étapes, captures, traces, un tableau de bord) | Oui (`.spec.ts` ou un `.zip` de projet Playwright) | Oui (serveur MCP stdio local) | Source disponible (WrightTest Source-Available License v1.0) |
| Assuremind | Oui (étapes en anglais courant, transformées en code par un modèle d’IA) | Oui (« No accounts, no cloud setup ») ; un fournisseur d’IA est nécessaire (clé d’API dans le cloud ou Ollama en local) | Chromium, Firefox, WebKit ; émulation d’appareils (iPhone, Pixel, iPad, Galaxy) | ? (rapports dans son Studio ; rapports HTML Allure) | ? (il génère du code Playwright ; export non mentionné) | ? (il utilise Playwright MCP pour générer du code ; pas de serveur MCP mentionné) | Apache-2.0 |
| INGenious | « No Code/Low Code » (un IDE) | ? | Canaux Chrome et Edge cités ; les autres non mentionnés ; options d’émulation (taille d’affichage, toucher, mobile, agent) | ? (rapports HTML et Extent intégrés) | ? | Oui (serveur MCP) | MIT |
| Codegen de Playwright | Non : il enregistre vos actions sous forme de code de test | Oui (un outil en ligne de commande local, sans compte) | Chromium, Firefox, WebKit (`--browser`) ; émulation d’appareils (`--device`) | ? (il génère du code) | Oui (JavaScript, Python, C#, Java) | ? | Apache-2.0 |
| Allgreen | Oui | Oui | Chromium, Firefox, WebKit ; Ordinateur et les appareils émulés de Playwright (Firefox n’a pas d’émulation mobile) | Oui (réussi/échec par navigateur et appareil, étapes sous forme de phrases, captures) | Oui (`allgreen export`) | Oui (`allgreen mcp`) | MIT |

« ? » veut dire que les pages du projet lui-même ne le disaient pas. Vérifié le 28 novembre 2026, à partir de ces sources :

- WrightTest : [README](https://github.com/AlexFilippov-it/wrighttest) et [LICENSE](https://github.com/AlexFilippov-it/wrighttest/blob/main/LICENSE).
- Assuremind : [README du paquet npm](https://www.npmjs.com/package/assuremind) et [site web](https://assuremind.in/).
- INGenious : [README](https://github.com/ing-bank/INGenious), [configuration des navigateurs](https://ing-bank.github.io/ingenious-doc/browsertesting/config/), [rapports](https://ing-bank.github.io/ingenious-doc/hiddengems/playwrightreporting/), [serveur MCP](https://ing-bank.github.io/ingenious-doc/ai/mcpserver/).
- Codegen de Playwright : [documentation](https://playwright.dev/docs/codegen), `npx playwright codegen --help` (Playwright 1.65.1), [licence](https://github.com/microsoft/playwright/blob/main/LICENSE).

Les projets changent vite. Si une ligne n’est plus à jour, [dites-le-nous](/allgreen/fr/help/faq/#signaler-un-problème).

## Allgreen et le codegen de Playwright

Le [codegen](https://playwright.dev/docs/codegen) est l’enregistreur fourni avec Playwright : vous parcourez votre site en cliquant, et il écrit le code du test pour vous. **Créer en naviguant** dans Allgreen lance exactement le même enregistreur, mais transforme vos actions en étapes en langage clair plutôt qu’en code.

Ce qui diffère :

- **Ce que vous obtenez** : le codegen vous donne du code, qu’un développeur garde et modifie. Allgreen vous donne un plan fait de phrases, que vous modifiez dans des menus, et peut l’[exporter](/allgreen/fr/teams/export-ci/) en code Playwright quand vous le voulez.
- **Les vérifications** : l’enregistreur d’Allgreen n’enregistre que les actions ; vous ajoutez les vérifications dans l’éditeur, depuis une liste (voir [Vérifications](/allgreen/fr/write/checks/)).
- **Lancer et lire** : le codegen s’arrête au code ; vous le lancez avec Playwright et lisez le rapport de Playwright. Allgreen lance les plans sur chaque navigateur et appareil du projet et affiche un rapport en mots simples.
- **Les mots de passe** : Allgreen range ce que vous tapez dans un champ de mot de passe en [secret](/allgreen/fr/write/sign-in-and-secrets/), jamais dans le plan.

Ce qui est pareil : les deux tournent sur votre ordinateur, ne demandent aucun compte, et utilisent les navigateurs de Playwright.

## Les limites d’Allgreen, honnêtement

- « Safari » veut dire WebKit piloté par Playwright, pas le vrai Safari.
- « iPhone » veut dire une émulation dans un navigateur de bureau (taille d’écran, toucher, agent), pas un vrai téléphone.
- L’enregistreur fonctionne dans Chromium à la taille Ordinateur, enregistre les actions mais pas les vérifications, et peut manquer une action très rapide juste après le chargement d’une page.
- Allgreen ne couvre pas encore tout ce que Playwright sait faire : la page [Couverture de Playwright](/allgreen/fr/reference/playwright-coverage/) liste ce qui est couvert et ce qui arrive ensuite.
