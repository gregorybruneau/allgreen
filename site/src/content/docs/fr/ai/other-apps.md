---
title: Connecter une autre app d’IA
description: Ajoutez Allgreen à toute app d’IA qui accepte les serveurs MCP locaux.
sidebar:
  order: 4
---

Toute app d’IA qui accepte les serveurs MCP locaux (« stdio ») peut utiliser Allgreen. MCP est une façon standard pour les apps d’IA d’utiliser d’autres programmes ; « stdio » signifie que l’app d’IA démarre le programme sur votre ordinateur et lui parle directement.

## Avec l’application de bureau

1. Dans Allgreen, ouvrez **Connecter une IA** dans la barre latérale.
2. Sous **Quelle app utilisez-vous ?**, choisissez l’onglet **Autre app (MCP)**.
3. Ouvrez les réglages MCP de votre app d’IA.
4. Ajoutez le serveur affiché par la page d’Allgreen (utilisez **Copier**). Il ressemble à ceci, avec les chemins de votre ordinateur :

   ```json
   {
     "mcpServers": {
       "allgreen": {
         "command": "<the app's Node>",
         "args": ["<the app's Allgreen>", "mcp", "--app", "--data-dir", "<the app's data folder>"]
       }
     }
   }
   ```

5. Si votre app demande la commande et ses arguments séparément, utilisez les deux champs sous le texte : **Commande** et **Arguments**. Chacun a son propre bouton de copie (**Copier la commande**, **Copier les arguments**).
6. Donnez un nom au serveur si votre app en demande un, par exemple `allgreen`.

Gardez l’application Allgreen ouverte pendant que l’IA s’en sert.

:::tip
Quand il vous faut la commande et ses arguments séparément, copiez-les avec leurs propres boutons plutôt que depuis le texte : les chemins y sont déjà mis entre guillemets là où il le faut.
:::

## En ligne de commande

Sans l’application de bureau, utilisez plutôt ce serveur :

- **Commande :** `npx`
- **Arguments :** `-y allgreen mcp --project /absolute/path/to/your/project`

Répétez `--project` avec un autre dossier pour donner plusieurs projets. Si votre app démarre le serveur dans votre dossier de projet, vous pouvez omettre `--project` : le dossier courant est alors le seul projet.

Sous Windows (hors WSL), si votre app n’arrive pas à démarrer `npx` (c’est le cas de Claude Code), utilisez `cmd` comme commande, et `/c npx -y allgreen mcp --project …` comme arguments.

## Vérifier que ça fonctionne

Avec l’application Allgreen ouverte (si vous l’utilisez), demandez à votre IA : « Liste mes projets Allgreen ». Elle doit répondre avec vos projets.

Si l’IA ne voit aucun outil Allgreen, vérifiez les réglages MCP de votre app : la plupart des apps indiquent si un serveur a démarré, et ses erreurs. En ligne de commande, un dossier qui ne contient aucun projet Allgreen arrête le serveur avec un message qui nomme ce dossier.
