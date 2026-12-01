---
title: Réglages du projet
description: Chaque réglage du projet, et ce que contient un dossier de projet.
sidebar:
  order: 4
---

Ouvrez **Réglages du projet** dans la barre latérale. Changez ce qu’il faut, puis cliquez sur **Enregistrer**. Les réglages s’appliquent à chaque plan du projet.

![Réglages du projet](../../../../assets/screens/fr/project-settings.png)

## Le site

| Réglage | Ce que c’est |
| --- | --- |
| **Nom du projet** | Le nom affiché dans Allgreen, de 1 à 120 caractères. |
| **Adresse du site** | L’adresse d’où part chaque plan, par exemple `https://boutique.exemple.fr`. Elle doit commencer par `http://` ou `https://`, et ne doit contenir ni identifiant ni mot de passe. Une étape **Aller à une page** y ajoute son adresse de page : `/panier` ouvre `https://boutique.exemple.fr/panier`. |

## Navigateurs et appareils

| Réglage | Ce que c’est |
| --- | --- |
| **Navigateurs** | Chromium, Firefox et WebKit (le moteur sur lequel Safari est construit). Au moins un. |
| **Appareils** | **Ordinateur** (une fenêtre de bureau, 1440×900) et n’importe quel téléphone ou tablette connu de Playwright. Au moins un. Les téléphones et tablettes sont émulés, pas réels. |

Chaque plan tourne sur chaque navigateur avec chaque appareil. Firefox ne sait pas émuler les téléphones : ces résultats affichent **N/A**. Voir [Lancer vos plans](/allgreen/fr/run/running/).

## Connexion

| Réglage | Ce que c’est |
| --- | --- |
| **Le site demande un mot de passe avant d’afficher quoi que ce soit** | Pour un site derrière une fenêtre de connexion du navigateur (authentification HTTP « Basic »). Remplissez alors **Identifiant**, et dans **Mot de passe** le nom du secret qui contient le mot de passe. |
| **Plan de connexion** | Un plan qui s’exécute avant les autres, pour qu’ils démarrent connectés. **Aucun** par défaut. |

Voir [Secrets et connexion](/allgreen/fr/write/sign-in-and-secrets/).

## Exécution

| Réglage | Ce que c’est | Par défaut |
| --- | --- | --- |
| **Nouvelles tentatives après un échec** | 0, 1 ou 2. Un plan qui échoue est relancé autant de fois avant de compter comme en échec, ou comme **Réussi, instable** si une nouvelle tentative passe. | 1 |
| **Patience (secondes)** | Combien de temps une étape attend un élément ou une vérification avant d’échouer, de 1 à 60. | **Par défaut** : 10 secondes pour les actions, 5 pour les vérifications |
| **S’arrêter après ce nombre d’échecs** | L’exécution s’arrête après ce nombre de résultats en échec. | Vide : l’exécution va jusqu’au bout |

Certaines limites sont fixes : ouvrir une page peut prendre jusqu’à 30 secondes, et un essai d’un plan jusqu’à 2 minutes.

## Conditions simulées

Comment le navigateur se présente à votre site, dans tous les plans : pendant les exécutions, et dans le code Playwright que vous exportez.

| Réglage | Ce que c’est | Par défaut | Playwright |
| --- | --- | --- | --- |
| **Langue du navigateur** | La langue que le navigateur demande au site, et celle dans laquelle s’écrivent les dates et les nombres : `fr-FR`, `en-US`, ou simplement `fr`. | Vide : celle du navigateur (anglais) | [`locale`](https://playwright.dev/docs/api/class-testoptions#test-options-locale) |
| **Fuseau horaire** | Le lieu dont le navigateur suit l’heure, choisi dans la liste, par exemple `Europe/Paris`. | Vide : celui de l’ordinateur | [`timezoneId`](https://playwright.dev/docs/api/class-testoptions#test-options-timezone-id) |
| **Apparence** | **Comme le site le choisit**, **Claire** ou **Sombre** : le navigateur demande au site son apparence claire ou sombre, comme quand le système est réglé ainsi. | **Comme le site le choisit** | [`colorScheme`](https://playwright.dev/docs/api/class-testoptions#test-options-color-scheme) |
| **Réduire les animations** | Le navigateur demande au site de retirer ses animations, comme les personnes qui les coupent dans les réglages de leur système. | Désactivé | [`reducedMotion: 'reduce'`](https://playwright.dev/docs/api/class-testoptions#test-options-reduced-motion) |
| **Taille de l’écran d’ordinateur** | **Largeur** (de 320 à 3840) et **Hauteur** (de 320 à 2400) de l’appareil **Ordinateur**, en pixels. Remplissez les deux, ou aucune. Les téléphones et tablettes gardent la leur. | Vide : 1440 × 900 | [`viewport`](https://playwright.dev/docs/api/class-testoptions#test-options-viewport) |
| **Les plans Chromium tournent dans** | **Chromium (téléchargé par Allgreen)**, **Google Chrome installé sur cet ordinateur** ou **Microsoft Edge installé sur cet ordinateur**. Les plans Firefox et WebKit ne changent pas. Chrome ou Edge doit être installé : sinon, l’exécution échoue et le dit. | **Chromium (téléchargé par Allgreen)** | [`channel`](https://playwright.dev/docs/api/class-testoptions#test-options-channel) |
| **Accepter un certificat que le navigateur ne reconnaît pas** | Ouvre un site dont le navigateur refuse le certificat, comme un serveur de test ou de préproduction au certificat auto-signé. Jamais pour un vrai site : là, un certificat non reconnu est un problème à voir. | Désactivé | [`ignoreHTTPSErrors`](https://playwright.dev/docs/api/class-testoptions#test-options-ignore-https-errors) |

## Imprévus

| Réglage | Ce que c’est |
| --- | --- |
| **Quand ceci apparaît** / **Cliquer sur ceci pour la fermer** | Quelque chose qui peut apparaître sur n’importe quelle page (une bannière de cookies, une fenêtre de newsletter), et l’élément qui la ferme. Allgreen la ferme chaque fois qu’elle gêne, dans tous les plans. Jusqu’à 10. |
| **Échouer quand la page a une erreur** | Une erreur dans le code de la page (JavaScript) fait échouer l’étape où elle survient. Désactivé par défaut. |

Voir [Imprévus](/allgreen/fr/run/surprises/).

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

- **`project.json`** : les réglages du projet.
- **`plans/`** : chaque plan est un fichier `.json`. Son nom de fichier (sans `.json`) est le nom que lui donne la ligne de commande, par exemple `allgreen run checkout`.
- **`files/`** : quand une étape envoie un fichier, Allgreen le copie ici, pour que le plan le retrouve sur n’importe quel ordinateur.
- **`references/`** : une image par vérification, navigateur, appareil et système, faite par la première exécution de chaque vérification « a la même apparence ».
- **`secrets.local.json`** : seulement avec la ligne de commande, les valeurs des secrets. L’application de bureau garde plutôt les secrets dans le trousseau de votre ordinateur.
- **`.gitignore`** : garde `secrets.local.json` hors de Git.

Vous pouvez partager le dossier `allgreen` avec votre équipe, par exemple dans Git ou un dossier synchronisé, mais **ne partagez jamais `secrets.local.json`**.

Les exécutions sont gardées à part des plans : dans `.allgreen/runs/` à côté de `allgreen/` avec la ligne de commande, ou dans le dossier de données de l’application avec l’application de bureau. Voir [où sont gardés les fichiers](/allgreen/fr/help/faq/#où-sont-gardés-mes-fichiers).

:::caution
`.allgreen/` contient des traces, des captures et des sessions de connexion enregistrées, qui peuvent contenir des secrets en clair. Ne le partagez pas.
:::
