---
title: "Réglages du projet"
description: "Chaque réglage du projet, et ce que contient un dossier de projet."
sidebar:
  order: 4
---

Ouvrez **Réglages du projet** dans la barre latérale. Changez ce dont vous avez besoin, puis cliquez sur **Enregistrer**. Les réglages s’appliquent à chaque plan du projet.

![Les réglages du projet](../../../../assets/screens/fr/project-settings.png)

## Le site

| Réglage | Ce que c’est |
| --- | --- |
| **Nom du projet** | Le nom affiché dans Allgreen, de 1 à 120 caractères. |
| **Adresse du site** | L’adresse d’où part chaque plan, par exemple `https://shop.example.com`. Elle doit commencer par `http://` ou `https://`, et ne doit contenir ni identifiant ni mot de passe. Une étape **Aller à une page** y ajoute l’adresse de sa page : `/cart` ouvre `https://shop.example.com/cart`. |

## Navigateurs et appareils

| Réglage | Ce que c’est |
| --- | --- |
| **Navigateurs** | Chromium, Firefox et WebKit (le moteur sur lequel Safari est construit). Au moins un. |
| **Appareils** | **Ordinateur** (une fenêtre d’ordinateur, 1440×900) et tout téléphone ou tablette que Playwright connaît. Au moins un. Les téléphones et tablettes sont émulés, pas réels. |

Chaque plan s’exécute sur chaque navigateur avec chaque appareil. Firefox ne sait pas émuler les téléphones : ces résultats affichent **N/A**. Voir [Lancer vos plans](/allgreen/fr/guides/running/).

## Connexion

| Réglage | Ce que c’est |
| --- | --- |
| **Le site demande un mot de passe avant d’afficher quoi que ce soit** | Pour un site derrière une fenêtre de connexion du navigateur (authentification HTTP « Basic »). Remplissez alors l’**Identifiant**, et dans **Mot de passe** le nom du secret qui contient le mot de passe. |
| **Plan de connexion** | Un plan qui s’exécute avant les autres, pour qu’ils démarrent connectés. **Aucun** par défaut. |

Voir [Secrets et connexion](/allgreen/fr/guides/secrets-and-sign-in/).

## Exécution

| Réglage | Ce que c’est | Par défaut |
| --- | --- | --- |
| **Nouvelles tentatives après un échec** | 0, 1 ou 2. Un plan qui échoue est relancé autant de fois avant de compter comme en échec, ou comme **Réussi, instable** si une nouvelle tentative réussit. | 1 |
| **Patience (secondes)** | Combien de temps une étape attend un élément ou une vérification avant d’échouer, de 1 à 60. | **Par défaut** : 10 secondes pour les actions, 5 pour les vérifications |
| **S’arrêter après ce nombre d’échecs** | L’exécution s’arrête après ce nombre de résultats en échec. | Vide : l’exécution va jusqu’au bout |

Certaines limites sont fixes : ouvrir une page peut prendre jusqu’à 30 secondes, et un essai d’un plan jusqu’à 2 minutes.

## Imprévus

| Réglage | Ce que c’est |
| --- | --- |
| **Quand ceci apparaît (une bannière de cookies, une fenêtre de newsletter…)** / **Cliquer sur ceci pour la fermer** | Quelque chose qui peut apparaître sur n’importe quelle page (une bannière de cookies, une fenêtre de newsletter), et l’élément qui le ferme. Allgreen le ferme chaque fois qu’il gêne, dans chaque plan. Jusqu’à 10. |
| **Échouer quand la page a une erreur** | Une erreur dans le code de la page (JavaScript) fait échouer l’étape où elle survient. Désactivé par défaut. |

Voir [Imprévus](/allgreen/fr/guides/surprises/).

## Le dossier du projet

Un projet est un dossier sur votre ordinateur. Allgreen garde tout ce dont il a besoin dans un dossier `allgreen` à l’intérieur :

```
your-project/
└── allgreen/
    ├── project.json         the project settings
    ├── plans/               one file per plan, such as checkout.json
    ├── files/               the files your plans upload
    ├── references/          the reference images of "looks the same" checks
    ├── secrets.local.json   secret values (command line only)
    └── .gitignore           keeps secrets.local.json out of Git
```

- **`plans/`** : chaque plan est un fichier `.json`. Son nom de fichier (sans `.json`) est le nom que lui donne la ligne de commande, par exemple `allgreen run checkout`.
- **`files/`** : quand une étape envoie un fichier, Allgreen le copie ici, pour que le plan le trouve sur n’importe quel ordinateur.
- **`references/`** : une image par vérification, navigateur, appareil et système, faite par la première exécution de chaque vérification « a la même apparence ».
- **`secrets.local.json`** : seulement en ligne de commande. L’application de bureau garde plutôt les secrets dans le trousseau de votre ordinateur.

Vous pouvez partager le dossier `allgreen` avec votre équipe, par exemple dans Git ou un dossier synchronisé, mais **ne partagez jamais `secrets.local.json`**.

Les exécutions sont gardées à part des plans : dans `.allgreen/runs/` à côté de `allgreen/` en ligne de commande, ou dans le dossier de données propre à l’application de bureau. Voir [où sont gardés les fichiers](/allgreen/fr/help/faq/#où-sont-gardés-mes-fichiers).

:::caution
`.allgreen/` contient des traces, des captures et des sessions de connexion enregistrées, qui peuvent contenir des secrets en clair. Ne le partagez pas.
:::
