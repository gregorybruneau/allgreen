---
title: "Votre premier projet"
description: "Créez ou ouvrez un projet, donnez-lui l’adresse de votre site, et choisissez ses navigateurs et ses appareils."
sidebar:
  order: 2
---

Un **projet** est un dossier de plans pour un site. Il contient l’adresse du site, les navigateurs et appareils sur lesquels tester, et vos plans.

## Créer un projet

### Dans l’application de bureau

1. Sur **Mes projets**, choisissez **Nouveau**.
2. Choisissez le dossier où va le projet : un dossier vide, ou le dossier de votre site.
3. Remplissez :
   - **Nom du projet** : le nom que vous voulez, par exemple « Ma boutique ».
   - **Adresse du site** : l’adresse d’où part chaque plan, par exemple `https://shop.example.com`.
4. Choisissez **Créer**.

Le projet s’ouvre sur la page **Plans**, avec un premier plan qui vérifie votre page d’accueil. Modifiez-le, ou supprimez-le.

### En ligne de commande

Lancez `npx allgreen` dans le dossier où va le projet. Si le dossier n’a pas encore de projet, vous voyez **Créer votre projet** : remplissez le **Nom du projet** et l’**Adresse du site**, puis choisissez **Créer le projet**.

## Ouvrir un projet que vous avez déjà

Dans l’application de bureau, sur **Mes projets**, choisissez **Ouvrir un dossier…** et choisissez le dossier qui contient le projet (celui qui a un dossier `allgreen` à l’intérieur). Il rejoint votre liste. Un seul projet est ouvert à la fois : **Changer de projet**, dans le menu, vous mène à un autre.

En ligne de commande, lancez `npx allgreen` dans ce dossier.

:::tip
Un collègue peut utiliser les mêmes plans : partagez le dossier du projet (par un disque partagé, un service de synchronisation ou git). Chacun garde ses propres exécutions et ses propres secrets sur son ordinateur.
:::

## Régler l’adresse, les navigateurs et les appareils

Ouvrez **Réglages du projet** dans le menu.

![Les réglages du projet](../../../../assets/screens/fr/project-settings.png)

- **Adresse du site** : d’où part chaque plan. Une étape « Aller à une page » n’a besoin que de la fin de l’adresse, comme `/panier`. Pour tester les mêmes plans sur une autre version de votre site (un site de test, une nouvelle version), changez cette adresse.
- **Navigateurs** : Chromium (le moteur de Chrome et d’Edge), Firefox, et WebKit (le moteur sur lequel Safari est construit). Chaque plan s’exécute sur chacun de ceux que vous choisissez.
- **Appareils** : **Ordinateur**, et des téléphones ou tablettes comme l’iPhone 15. Un nouveau projet a Ordinateur et iPhone 15.

Choisissez **Enregistrer** quand vous avez fini.

:::note[À propos des téléphones et de Safari]
Un téléphone, ici, est **émulé** : un navigateur d’ordinateur prend la taille d’écran, le tactile et l’identité du téléphone. C’est proche d’un vrai téléphone, mais ce n’en est pas un. De la même façon, WebKit n’est pas le vrai Safari. Firefox ne sait pas émuler les téléphones : ses résultats sur téléphone affichent **N/A**.
:::

La même page a d’autres réglages : un mot de passe que le site demande avant d’afficher quoi que ce soit, un plan de connexion qui s’exécute en premier, combien de nouvelles tentatives reçoit un plan en échec, combien de temps une étape attend, et des bannières à fermer dès qu’elles apparaissent (une bannière de cookies, une fenêtre de newsletter).

## Ce qui est enregistré, et où

Vos plans sont des fichiers, dans le dossier `allgreen` de votre projet :

| Quoi | Où |
| --- | --- |
| Les réglages du projet | `allgreen/` dans le dossier du projet |
| Vos plans, un fichier chacun | `allgreen/plans/` |
| Les fichiers que vos plans envoient | `allgreen/files/` |
| Les références des vérifications d’apparence | `allgreen/references/` |
| Les exécutions (rapports, captures, vidéos) | Sur cet ordinateur seulement |
| Les secrets (mots de passe…) | Sur cet ordinateur seulement |

Vous pouvez donc copier, partager ou sauvegarder le dossier du projet : vos plans le suivent, vos secrets non.

- Dans l’**application de bureau**, les exécutions restent dans le dossier propre à l’application, et les secrets dans le trousseau de votre ordinateur.
- En **ligne de commande**, les exécutions sont dans `.allgreen/runs/` à côté du dossier `allgreen`, et les secrets dans `allgreen/secrets.local.json`. Ne partagez ni l’un ni l’autre. Si vous utilisez git, le fichier des secrets est déjà laissé de côté ; ajoutez aussi `.allgreen/` à votre `.gitignore`.

:::caution
Les exécutions prennent de la place : chaque essai en échec garde une vidéo. En ligne de commande, supprimez les anciens dossiers de `.allgreen/runs/` pour libérer de la place.
:::

## Ensuite

[Écrivez votre premier plan](/allgreen/fr/start/first-plan/).
