---
title: Connecter Claude Code
description: Ajoutez Allgreen à Claude Code en une commande, depuis l’application de bureau ou depuis votre dossier de projet.
sidebar:
  order: 3
---

Claude Code ajoute Allgreen avec une seule commande dans un terminal.

## Avec l’application de bureau

1. Dans Allgreen, ouvrez **Connecter une IA** dans la barre latérale.
2. Sous **Quelle app utilisez-vous ?**, choisissez l’onglet **Claude Code**.
3. Cliquez sur **Copier**, puis collez et lancez la commande dans un terminal. Elle ressemble à ceci, avec les chemins de votre ordinateur :

   ```sh
   claude mcp add --transport stdio allgreen -- "<the app's Node>" "<the app's Allgreen>" mcp --app --data-dir "<the app's data folder>"
   ```

4. Dans Claude Code, tapez `/mcp` : « allgreen » doit apparaître connecté.

Claude Code travaille alors sur les projets de l’application, avec les secrets et l’historique des exécutions que vous voyez dans l’application. Gardez l’application ouverte pendant ce temps.

## En ligne de commande

Sans l’application de bureau, Claude Code peut servir le projet d’un dossier. Lancez ceci dans votre dossier de projet (celui qui contient `allgreen/`) :

```sh
claude mcp add --transport stdio allgreen -- npx -y allgreen mcp
```

Sous Windows (hors WSL), Claude Code a besoin de `cmd /c` pour démarrer `npx` :

```sh
claude mcp add --transport stdio allgreen -- cmd /c npx -y allgreen mcp
```

Claude Code n’atteint que ce dossier. Pour lui donner plusieurs dossiers, ajoutez `--project <folder>` à la fin de la commande, une fois par dossier, celui-ci compris : dès que vous indiquez des dossiers, le dossier courant n’est plus ajouté pour vous.

### Le partager avec votre équipe

Pour le mettre en place pour tous ceux qui ouvrent le projet dans Claude Code, ajoutez un fichier nommé `.mcp.json` à la racine du projet :

```json
{ "mcpServers": { "allgreen": { "command": "npx", "args": ["-y", "allgreen", "mcp"] } } }
```

:::note
En ligne de commande, une exécution lancée par l’IA s’arrête quand Claude Code ferme la connexion. Dans l’application de bureau, les exécutions continuent : elles appartiennent à l’application.
:::

## Vérifier que ça fonctionne

1. Tapez `/mcp` dans Claude Code : « allgreen » doit apparaître connecté.
2. Demandez : « Liste mes projets Allgreen ». Claude Code doit répondre avec vos projets, ou avec le dossier que vous avez configuré.

Voir aussi la [référence de la ligne de commande](/allgreen/fr/reference/cli/).
