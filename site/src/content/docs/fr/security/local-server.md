---
title: Le serveur local
description: Comment le serveur local de l’application ne répond qu’à ses propres pages, comment fonctionne le fichier de connexion de l’IA, et ce que la fenêtre de l’application de bureau a le droit de faire.
sidebar:
  order: 3
---

L’interface d’Allgreen est une page web servie par un petit serveur sur votre ordinateur. L’application de bureau le démarre et l’affiche dans sa fenêtre ; `allgreen ui` le démarre et l’ouvre dans votre navigateur. Cette page explique comment ce serveur tient à l’écart les autres programmes et les autres pages web.

## Seulement sur cet ordinateur

Le serveur n’écoute que sur `127.0.0.1`, l’adresse de votre propre ordinateur : les autres ordinateurs de votre réseau ne peuvent pas l’atteindre. Il utilise le port 4747, ou un autre port libre si celui-ci est pris.

## Un jeton de session

À chaque démarrage, le serveur crée un nouveau **jeton de session** : 32 octets aléatoires. La page qu’ouvre l’application le porte dans son adresse (`?token=…`), et chaque demande portant sur vos données doit le présenter. Une demande sans le bon jeton est refusée.

- Les demandes de données (`/api/…`) envoient le jeton dans un en-tête.
- Les captures, vidéos et traces sont chargées directement par la page, qui ne peut pas envoyer d’en-tête : pour elles seules, et en lecture seulement, le jeton peut figurer dans l’adresse.
- L’interface elle-même (sa page, ses scripts et ses styles) n’a pas besoin de jeton : elle ne contient aucune de vos données.

## Les autres pages web sont tenues à l’écart

Une page web que vous visitez dans votre navigateur pourrait essayer d’envoyer des demandes à `127.0.0.1`. Le serveur les refuse :

- **Contrôle de l’hôte.** Une demande doit être adressée à `127.0.0.1:<port>` ou `localhost:<port>`. Cela bloque le **DNS rebinding**, une ruse par laquelle un site web fait pointer son propre nom vers votre ordinateur pour atteindre les serveurs locaux.
- **Contrôle de l’origine.** Quand une demande indique quelle page l’a envoyée, cette page doit être celle du serveur lui-même. Une demande venant de tout autre site est refusée, avec ou sans jeton.

Les réponses contenant des données ne sont jamais mises en cache, et une demande en échec est journalisée sans son message, qui pourrait contenir un secret.

## Les fichiers d’une exécution

Le serveur ne donne que les fichiers cités par le rapport d’une exécution : ses captures, ses vidéos et ses traces. Les autres fichiers d’une exécution, comme la session de connexion enregistrée, ne sont pas servis.

## Le fichier de connexion de l’IA

Dans l’application de bureau, une app d’IA atteint l’application par un petit programme qu’elle démarre, `allgreen mcp --app` (la commande donnée par la page **Connecter une IA**). Ce programme trouve l’application ouverte grâce à un **fichier de connexion**, `mcp.json`, dans le dossier de données de l’application.

- Le fichier contient l’adresse du serveur, un jeton propre à l’IA et le numéro de processus de l’application. Il est écrit au démarrage de l’application et supprimé quand elle se ferme.
- Sous macOS et Linux, seul votre compte utilisateur peut le lire. Sous Windows, il est protégé par les permissions de votre dossier utilisateur.

:::note[Le fichier n’ouvre que la route de l’IA]
Le jeton du fichier est celui de l’IA, pas celui de la fenêtre : il n’ouvre que la route de l’IA (`/api/app/mcp`), et le reste de l’application le refuse. Le jeton de session de la fenêtre ne quitte jamais l’application. Un programme qui peut lire le fichier, et qui tourne sous votre compte, ne peut donc faire que ce que l’IA peut faire avec ses [outils](/allgreen/fr/ai/tools/), qui ne donnent jamais la valeur d’un secret.
:::

- Si l’application est fermée, ou si son processus a disparu, l’IA reçoit le message « The Allgreen app is not open » (l’application Allgreen n’est pas ouverte).

En ligne de commande (`allgreen mcp` sans `--app`), il n’y a ni serveur ni fichier de connexion : l’app d’IA démarre Allgreen et lui parle directement, sur votre ordinateur.

## Ce que la fenêtre de l’application de bureau a le droit de faire

La fenêtre de l’application de bureau n’affiche que deux sortes de pages : les pages de son propre serveur, sur `127.0.0.1` au port du serveur, et une page locale affichée pendant le démarrage du serveur. Tout autre lien s’ouvre dans votre navigateur habituel, et seuls les liens web (`http` et `https`) s’y ouvrent.

Les pages de l’application ne peuvent demander que trois choses à l’application de bureau :

- **choisir un dossier**, avec la fenêtre de choix de dossier de votre système ;
- **ouvrir un lien web** dans votre navigateur habituel ;
- **faire passer la fenêtre au premier plan**, quand une IA vous montre une page.

Rien d’autre : les pages de la fenêtre ne peuvent ni lancer de programmes ni lire de fichiers elles-mêmes. Le serveur tourne sous votre compte utilisateur, dans son propre processus, et s’arrête quand vous quittez l’application.

## Le dossier de données

L’application de bureau garde ses données dans `~/Library/Application Support/Allgreen` sous macOS, et `%LOCALAPPDATA%\Allgreen\data` sous Windows : sa liste de projets, les exécutions, les navigateurs qu’elle a installés, le fichier de connexion et un journal du serveur (`logs/allgreen.log`, réécrit à chaque lancement). Vos secrets n’y sont pas : ils sont dans le trousseau.
