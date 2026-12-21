---
title: Connecter Claude Desktop
description: Installez l’extension Allgreen dans Claude Desktop, ou ajoutez Allgreen à sa configuration à la main.
sidebar:
  order: 2
---

Claude Desktop peut utiliser les projets de l’application de bureau Allgreen. L’application prépare tout : vous installez un seul fichier.

## Avec l’extension (recommandé)

1. Dans Allgreen, ouvrez **Connecter une IA** dans la barre latérale.
2. Sous **Quelle app utilisez-vous ?**, gardez l’onglet **Claude Desktop**.
3. Sous **Extension (recommandé)**, cliquez sur **Enregistrer l’extension**. Allgreen enregistre `Allgreen.mcpb` dans votre dossier Téléchargements et indique où : **Enregistrée :** suivi du chemin du fichier.
4. Double-cliquez `Allgreen.mcpb`. Ou dans Claude Desktop : Paramètres, Application de bureau, Extensions (Gérer), Paramètres avancés, Installer une extension…, puis choisissez le fichier.
5. Vérifiez ce que Claude Desktop en affiche et confirmez l’installation.

:::note[Faite pour cet ordinateur]
L’extension démarre la copie d’Allgreen propre à l’application, sur cet ordinateur. Elle ne fonctionne pas sur un autre ordinateur : enregistrez-la à nouveau là-bas. Elle suit les mises à jour de l’application : inutile de l’enregistrer à nouveau après une mise à jour.
:::

## À la main

Si vous préférez ne pas installer d’extension :

1. Sur la page **Connecter une IA**, onglet **Claude Desktop**, cliquez sur **Autre méthode : modifier la configuration à la main**.
2. Dans Claude Desktop : Paramètres, Développeur, Modifier la config.
3. Cliquez sur **Copier** dans la page d’Allgreen, et ajoutez le texte au fichier qui s’ouvre. Il ressemble à ceci, avec les chemins de votre ordinateur :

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

   Si le fichier a déjà une section `mcpServers`, ajoutez seulement la partie `"allgreen": {…}` à l’intérieur.
4. Redémarrez Claude Desktop.

## Vérifier que ça fonctionne

Avec l’application Allgreen ouverte, demandez à Claude : « Liste mes projets Allgreen ». Il doit répondre avec les projets que vous voyez dans l’application.

Si Claude dit que l’application Allgreen n’est pas ouverte, ouvrez-la et redemandez. Gardez l’application ouverte pendant que Claude s’en sert.

## Sans l’application de bureau

Si vous utilisez Allgreen en ligne de commande, Claude Desktop peut utiliser directement vos dossiers de projet. Claude Desktop ne démarre pas dans votre dossier de projet : indiquez-le avec `--project`. Ajoutez ceci à `claude_desktop_config.json` (Paramètres, Développeur, Modifier la config) :

```json
{
  "mcpServers": {
    "allgreen": {
      "command": "npx",
      "args": ["-y", "allgreen", "mcp", "--project", "/absolute/path/to/your/project"]
    }
  }
}
```

Répétez `--project` avec un autre dossier pour donner plusieurs projets à Claude. Claude n’atteint aucun autre dossier. Redémarrez ensuite Claude Desktop.

La ligne de commande donne à Claude moins d’outils que l’application : voir [Les outils de l’IA](/allgreen/fr/ai/tools/).
