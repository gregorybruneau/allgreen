---
title: "Connecter une IA"
description: "Laissez Claude ou une autre app d’IA écrire vos plans, les lancer et lire les rapports."
sidebar:
  order: 11
---

Une app d’IA compatible MCP (une façon standard pour les apps d’IA d’utiliser d’autres programmes) peut travailler avec Allgreen pour vous : écrire des plans à partir d’une description, les lancer, lire les rapports et expliquer ce qui a échoué. Ce sont les plans, et non l’IA, qui décident de ce qui a réussi.

## Dans l’application de bureau

Ouvrez **Connecter une IA** dans la barre latérale. Sous **Quelle app utilisez-vous ?**, choisissez la vôtre et suivez les étapes affichées.

### Claude Desktop

**Extension (recommandé) :**

1. Cliquez sur **Enregistrer l’extension**. Allgreen enregistre `Allgreen.mcpb` dans votre dossier Téléchargements. Elle est faite pour cet ordinateur.
2. Double-cliquez `Allgreen.mcpb`. Ou dans Claude Desktop : Paramètres, Application de bureau, Extensions (Gérer), Paramètres avancés, Installer une extension…, puis choisissez le fichier.
3. Vérifiez ce que Claude Desktop en affiche et confirmez l’installation.

**Autre méthode : modifier la configuration à la main.** Dans Claude Desktop, ouvrez Paramètres, Développeur, Modifier la config. Ajoutez le texte qu’affiche la page (utilisez **Copier**), puis redémarrez Claude Desktop.

### Claude Code

Copiez la commande qu’affiche la page et lancez-la dans un terminal. Puis, dans Claude Code, tapez `/mcp` : « allgreen » doit apparaître connecté.

### Autre app (MCP)

Toute app qui accepte les serveurs MCP locaux (« stdio ») convient. Ouvrez les réglages MCP de votre app et ajoutez le serveur qu’affiche la page. Si votre app demande la **Commande** et ses **Arguments** séparément, copiez chacun avec son propre bouton.

### Essayez

Avec l’app Allgreen ouverte, demandez à votre IA : « Liste mes projets Allgreen ».

:::note
Gardez l’app Allgreen ouverte pendant que l’IA s’en sert.
:::

## En ligne de commande

Sans l’application de bureau, `allgreen mcp` sert le projet du dossier courant. Dans Claude Code, lancez ceci dans le dossier de votre projet (celui qui contient `allgreen/`) :

```sh
claude mcp add --transport stdio allgreen -- npx -y allgreen mcp
```

Sous Windows (hors WSL), utilisez `claude mcp add --transport stdio allgreen -- cmd /c npx -y allgreen mcp`.

Pour Claude Desktop ou une autre app qui ne démarre pas dans le dossier de votre projet, nommez le dossier avec `--project`, comme dans `npx -y allgreen mcp --project /path/to/your/project`. Voir la [référence de la ligne de commande](/allgreen/fr/reference/cli/#allgreen-mcp).

## Ce que l’IA peut faire

| L’IA peut… | Comment |
| --- | --- |
| Voir vos projets | Leur dossier, leur nom et l’adresse du site |
| Voir les plans et les secrets d’un projet | Les plans, et le nom de chaque secret et s’il a une valeur |
| Lire un plan | Ses étapes, chacune avec sa phrase |
| Écrire un plan | Créer un plan, ou en modifier un. C’est refusé si le plan a changé depuis que l’IA l’a lu, pour qu’elle n’écrase jamais vos modifications |
| Lancer des plans | Tous ou certains, en arrière-plan, une exécution à la fois |
| Lire les résultats | Chaque plan, navigateur et appareil : réussi ou en échec, l’étape en échec et pourquoi |
| Voir les captures | Les captures d’une exécution, et d’un échec |
| Lister les exécutions passées | Les 20 plus récentes |

Dans l’application de bureau, elle peut aussi :

- créer un projet, ou ajouter un dossier qui en contient déjà un ;
- arrêter une exécution ;
- **vous montrer** un projet, un plan ou un rapport dans la fenêtre d’Allgreen, ramenée au premier plan. Elle ne vous fait pas quitter une page qui a des modifications non enregistrées ou une exécution en cours.

Les vidéos et les traces ne sont pas données à l’IA : elle vous donne leur emplacement, pour que vous les ouvriez.

## Confidentialité

- **Allgreen lui-même reste sur votre ordinateur.** Il parle à l’app d’IA sur votre ordinateur seulement ; il n’ouvre aucune connexion à internet pour cela. Dans l’application de bureau, l’IA n’atteint que les projets de l’application. Avec `allgreen mcp`, elle n’atteint que les dossiers que vous avez nommés (ou le dossier courant), et aucun autre.
- **L’IA ne voit ni ne définit jamais la valeur d’un secret.** Quand un secret n’a pas de valeur, elle vous demande de la définir sur la page **Secrets**.
- **Ce que lit l’IA part chez son fournisseur.** Vos plans, les résultats et les captures que l’IA ouvre sont envoyés au service d’IA, comme tout ce que vous lui montrez. Une capture montre ce que montre la page : un champ de mot de passe affiche des points, mais un secret saisi dans un champ ordinaire peut s’y lire.
