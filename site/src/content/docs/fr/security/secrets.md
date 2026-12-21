---
title: Comment les secrets sont gardés
description: Où Allgreen garde la valeur des secrets, comment il la masque, ce qui peut encore la montrer, et les bonnes habitudes.
sidebar:
  order: 2
---

Un secret est une valeur privée utilisée par vos plans, comme un mot de passe. Cette page explique comment Allgreen la protège. Pour ajouter et utiliser des secrets, voir [Secrets et connexion](/allgreen/fr/write/sign-in-and-secrets/).

## Où les valeurs sont gardées

**Dans l’application de bureau**, la valeur des secrets est gardée dans le trousseau de votre ordinateur, le coffre à mots de passe du système : le Gestionnaire d’identification sous Windows, le Trousseau sous macOS. Chaque projet a sa propre entrée, sous le nom « Allgreen ». Rien qui concerne les secrets n’est écrit dans le dossier du projet.

**En ligne de commande**, la valeur des secrets est gardée dans `allgreen/secrets.local.json`, dans votre dossier de projet. Sous macOS et Linux, Allgreen écrit le fichier de façon que seul votre compte utilisateur puisse le lire ; sous Windows, il est protégé par les permissions de votre dossier. `allgreen init` ajoute aussi un `.gitignore` dans `allgreen/` pour que Git laisse le fichier de côté.

:::caution
`secrets.local.json` contient les valeurs en clair. Ne le partagez pas, ne l’envoyez pas et ne le copiez pas dans un dossier partagé. Si votre dossier de projet est synchronisé avec un stockage en ligne, ce fichier l’est aussi.
:::

La valeur d’un secret tient sur une ligne de texte : Allgreen refuse les retours à la ligne, les tabulations et les autres caractères invisibles.

## Comment elles sont masquées

- **Dans les plans**, une étape ne contient que le nom du secret, écrit `{{NAME}}`, jamais la valeur.
- **Dans l’éditeur et dans les rapports**, une étape qui utilise un secret affiche `••••`, par exemple : Remplir « Mot de passe » avec ••••.
- **Dans les rapports, les messages et la sortie de la ligne de commande**, Allgreen remplace par `••••` la valeur de chaque secret enregistré qu’il trouve, même là où une étape a tapé cette valeur en clair au lieu d’utiliser le secret. Il repère aussi la valeur écrite sous les formes que lui donnent les messages d’erreur et les adresses web. Un mot de passe qui n’a jamais été enregistré comme secret n’est masqué nulle part.
- **Dans la page Secrets**, une valeur enregistrée n’est plus jamais affichée, pas même à vous.
- **Dans les tests Playwright exportés**, un secret est lu dans une variable d’environnement, `ALLGREEN_<NAME>`, jamais écrit dans le test.
- **Pour une IA**, aucun outil ne lit ni ne définit une valeur. Voir [Ce que voit l’IA](/allgreen/fr/ai/what-the-ai-sees/).

## Ce qui peut encore montrer un secret

Le masquage s’applique au texte qu’écrit Allgreen. Certains fichiers enregistrent ce qui s’est passé dans le navigateur, et peuvent contenir une valeur en clair :

- **Les traces.** Une trace enregistre tout ce qu’a fait le navigateur, y compris ce qui a été tapé. Ne partagez une trace qu’avec une personne de confiance.
- **Les captures et les vidéos.** Elles montrent ce que montrait la page. Un champ de mot de passe affiche des points, mais un secret tapé dans un champ ordinaire peut se lire.
- **Les fichiers réseau.** Chaque plan qui échoue garde, dans un fichier `.har`, tout ce que la page a envoyé et reçu (chaque plan, si vous l’avez demandé) : ce qui a été tapé dans un formulaire, mots de passe compris, et les cookies de session. Ne le partagez qu’avec une personne de confiance.
- **Les sessions de connexion enregistrées.** Après le plan de connexion, l’exécution garde la session connectée, pour que les autres plans démarrent connectés. Quiconque a ce fichier peut agir avec le compte de test jusqu’à l’expiration de la session. Seule la plus récente est gardée : quand une exécution se connecte, les sessions des exécutions précédentes sont effacées (leurs rapports restent).
- **Les fichiers propres à Playwright**, comme les notes d’erreur qu’il écrit à côté d’un échec, et son rapport brut si une exécution est interrompue.

Ces fichiers restent dans le dossier des exécutions, sur votre ordinateur.

## Le dossier des exécutions

- **En ligne de commande**, les exécutions sont gardées dans `.allgreen/runs/` dans votre dossier de projet. Allgreen ajoute dans `.allgreen/` un `.gitignore` qui laisse tout son contenu hors de Git. Ne partagez pas le dossier `.allgreen/`.
- **Dans l’application de bureau**, les exécutions sont gardées dans le dossier de données de l’application, hors de votre projet : `~/Library/Application Support/Allgreen` sous macOS, `%LOCALAPPDATA%\Allgreen\data` sous Windows.

Allgreen ne supprime pas les anciennes exécutions à votre place. Supprimez celles dont vous n’avez plus besoin, surtout celles dont les traces peuvent montrer un secret.

## Les bonnes habitudes

- **Testez avec un compte de test**, pas le vôtre ni celui d’un client. Si une valeur fuit par une trace ou une capture, elle ne pourra pas faire grand mal.
- **Testez un site de test** (un site de préproduction) quand vous en avez un, plutôt que le site en ligne.
- **Utilisez un secret pour tout ce qui est privé**, même une adresse e-mail de test que vous préférez ne pas partager : les plans sont souvent partagés, et une IA les lit en entier.
- **Effacez un secret** dans la page Secrets quand vous n’en avez plus besoin.
