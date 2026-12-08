---
title: Installer Allgreen
description: Téléchargez l’application de bureau, ou utilisez Allgreen en ligne de commande.
sidebar:
  order: 2
---

Vous pouvez utiliser Allgreen de deux façons :

- **L’application de bureau**, pour Windows et macOS. Rien d’autre à installer.
- **La ligne de commande**, sur tout système avec Node. Elle ouvre le même éditeur dans votre navigateur web.

Les deux vous donnent le même éditeur, les mêmes plans et les mêmes rapports.

## L’application de bureau

1. Ouvrez la [page des versions d’Allgreen](https://github.com/gregorybruneau/allgreen/releases).
2. Sous la dernière version, téléchargez le fichier de votre système :
   - **Windows** : l’installateur, dont le nom se termine par `-setup.exe`.
   - **macOS** : le fichier dont le nom se termine par `_macos-arm64.zip`, pour les Mac à puce Apple (M1 et plus récents). Ouvrez-le, puis glissez Allgreen dans votre dossier Applications.
3. Sous Windows, double-cliquez sur l’installateur. Il installe Allgreen pour vous seul, donc il ne demande pas de mot de passe administrateur.
4. Ouvrez Allgreen.

:::caution[Windows peut vous avertir la première fois]
L’installateur Windows n’est pas encore signé, donc Windows peut afficher « Windows a protégé votre ordinateur ». Choisissez **Informations complémentaires**, puis **Exécuter quand même**.
:::

:::caution[macOS peut refuser de l’ouvrir la première fois]
L’application macOS n’est pas encore notariée par Apple, donc macOS peut dire qu’il ne peut pas la vérifier. Pour l’ouvrir quand même, allez dans **Réglages Système**, puis **Confidentialité et sécurité**, et choisissez **Ouvrir quand même** à côté du message au sujet d’Allgreen.
:::

:::note
Il n’y a pas encore d’application de bureau pour Linux. Sous Linux, utilisez la ligne de commande ci-dessous.
:::

### Les navigateurs, la première fois

La première fois que vous ouvrez l’application, elle télécharge les navigateurs dans lesquels vos plans s’exécutent : Chromium, Firefox et WebKit (environ 500 Mo). Elle ne le fait qu’une fois. Gardez l’application ouverte jusqu’à la fin du téléchargement.

Vous les retrouvez à tout moment sur la page **Navigateurs**, dans le menu de l’application. Si un téléchargement échoue, cette page dit pourquoi (pas de connexion, un disque plein…) et propose **Réessayer**.

### Une nouvelle version

À son ouverture, l’application vous prévient si une version plus récente d’Allgreen est sortie, avec un lien pour la télécharger. Installez-la comme ci-dessus : vos projets, vos plans et vos exécutions sont gardés.

## La ligne de commande

Il vous faut [Node](https://nodejs.org/) 22.18 ou plus récent.

### Essayez d’abord la démo

Dans un terminal, lancez :

```sh
npx allgreen demo
```

Elle ouvre l’éditeur sur un projet de démonstration et une petite boutique de démonstration, tous deux sur votre ordinateur. Appuyez sur `Ctrl-C` dans le terminal pour tout arrêter ; la démo est supprimée.

### Sur votre propre site

1. Créez un dossier pour vos tests, ou ouvrez le dossier du projet de votre site.
2. Dans un terminal, dans ce dossier, lancez :

   ```sh
   npx allgreen
   ```

3. Allgreen ouvre l’éditeur dans votre navigateur web. Si le dossier n’a pas encore de projet, il vous propose d’en créer un (voir [Votre premier projet](/allgreen/fr/start/first-project/)).

Gardez le terminal ouvert pendant que vous travaillez. `Ctrl-C` arrête Allgreen.

:::caution[La page a perdu son lien]
L’adresse qu’ouvre Allgreen contient une clé privée, pour que seule votre page puisse lui parler. Si vous relancez Allgreen, ouvrez la nouvelle adresse qu’il affiche dans le terminal.
:::

### Les navigateurs

Téléchargez les navigateurs une fois avec :

```sh
npx allgreen install-browsers
```

Cela installe Chromium, Firefox, WebKit, et ce dont Allgreen a besoin pour filmer (les essais en échec, et chaque plan d’une exécution filmée).

Sous Linux, les navigateurs ont aussi besoin de quelques bibliothèques du système. Si un navigateur ne démarre pas, lancez `npx playwright install-deps` (il peut vous demander votre mot de passe).

## Ensuite

[Créez votre premier projet](/allgreen/fr/start/first-project/).
