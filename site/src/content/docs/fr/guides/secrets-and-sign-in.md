---
title: "Secrets et connexion"
description: "Gardez les mots de passe hors de vos plans, connectez-vous une fois pour tous les plans, et passez le mot de passe d’un site."
sidebar:
  order: 6
---

Beaucoup de sites demandent de se connecter. Allgreen vous permet de le faire sans écrire de mot de passe dans un plan, et sans vous reconnecter dans chaque plan.

## Les secrets

Un **secret** est une valeur privée qu’utilisent vos plans : un mot de passe, un numéro de carte, un code. Un plan ne contient jamais la valeur elle-même, seulement le **nom** du secret.

![La page Secrets](../../../../assets/screens/fr/secrets.png)

### Les noms

Un nom de secret utilise des majuscules, des chiffres et des tirets bas, et commence par une lettre : `PASSWORD`, `SITE_PASSWORD`, `CARD_NUMBER`. Quand vous tapez un nom, les espaces deviennent `_` pour vous.

### Ajouter un secret

Vous pouvez ajouter un secret à deux endroits :

- **Sur la page Secrets.** Ouvrez **Secrets** dans la barre latérale. Sous **Ajouter un secret**, tapez un **Nom** et une **Valeur**, puis cliquez sur **Ajouter**.
- **Depuis une étape.** Dans une étape qui saisit ou choisit une valeur, activez **Utiliser un secret**. Choisissez un nom dans **Secret**, ou tapez-en un nouveau. S’il n’a pas encore de valeur, un champ **Valeur de …** s’affiche : tapez la valeur et cliquez sur **Définir**. Elle est enregistrée tout de suite, sur cet ordinateur seulement.

Ces étapes peuvent utiliser un secret : **Remplir un champ**, **Choisir dans une liste**, **Vérifier un champ** (sa valeur) et **Vérifier un élément** (a un attribut).

Sur la page Secrets, chaque secret affiche **Valeur enregistrée** ou **Pas encore de valeur**. Pour changer une valeur, tapez-la sur sa ligne et cliquez sur **Définir**. **Effacer** retire la valeur.

:::note
Si un plan utilise un secret sans valeur, l’exécution ne démarre pas. Allgreen nomme les secrets manquants et propose **Ouvrir Secrets**.
:::

### Où sont gardés les secrets

Les secrets ne quittent jamais votre ordinateur, et Allgreen ne les envoie jamais nulle part.

- **Dans l’application de bureau**, ils sont gardés dans le trousseau de votre ordinateur (le coffre à mots de passe du système).
- **En ligne de commande**, ils sont gardés dans `allgreen/secrets.local.json`, dans le dossier de votre projet. Allgreen marque ce fichier pour que Git le laisse de côté. Ne le partagez pas.

### Jamais affichés

Une fois enregistrée, une valeur n’est plus jamais affichée, pas même à vous. Si vous l’oubliez, définissez-en une nouvelle.

Dans l’éditeur de plan et dans les rapports, une étape qui utilise un secret affiche `••••` à la place de la valeur, par exemple : Remplir « Mot de passe » avec ••••. Les rapports et l’affichage de la ligne de commande ne contiennent jamais les valeurs des secrets.

:::caution
Une capture montre ce que montre la page. Un champ de mot de passe affiche des points, mais un secret saisi dans un champ ordinaire peut se lire dans les captures, dans la vidéo d’un essai en échec et dans la trace. La trace contient tout ce qui a été saisi pendant l’exécution : ne la partagez qu’avec une personne de confiance.
:::

### L’enregistreur transforme les mots de passe en secrets

Quand vous utilisez **Créer en naviguant** et tapez dans un champ de mot de passe, Allgreen n’écrit pas ce que vous avez tapé dans le plan. Il le garde comme secret, nommé d’après le champ (un champ appelé « Password » donne `PASSWORD`), et l’étape utilise ce secret. À la fin, l’enregistreur vous dit quels secrets il a créés.

## Le plan de connexion

La plupart des plans ont besoin que vous soyez connecté. Au lieu de répéter les étapes de connexion dans chaque plan, écrivez-les une fois, dans un plan à part :

1. Créez un plan, par exemple « Se connecter », qui va à la page de connexion, remplit l’e-mail et le mot de passe (avec un secret), clique sur le bouton et vérifie que vous êtes connecté.
2. Ouvrez **Réglages du projet** et choisissez-le comme **Plan de connexion**. Cliquez sur **Enregistrer**.

Désormais, le plan de connexion **s’exécute en premier**, sur chaque navigateur et appareil. Allgreen garde la session qu’il a ouverte (les cookies qui disent « cette personne est connectée ») et **chaque autre plan démarre connecté** avec elle. Sur la page Plans, le plan affiche une étiquette **Connexion**.

- Quand vous lancez un seul plan, le plan de connexion s’exécute aussi, en premier.
- Si le plan de connexion échoue, les autres plans ne peuvent pas démarrer connectés : ils s’affichent comme **Non lancé**. Corrigez d’abord le plan de connexion.
- **Créer en naviguant** démarre connecté aussi, avec la session de la dernière exécution qui en a enregistré une. S’il n’y en a pas encore, lancez d’abord vos plans une fois.

:::tip
Terminez votre plan de connexion par une vérification, comme « Vérifier qu’un élément est affiché » sur votre nom ou sur un lien « Se déconnecter ». Ainsi, une connexion ratée est détectée tout de suite, pas plus tard dans un autre plan.
:::

## Un site qui demande d’abord un mot de passe

Certains sites de test affichent une fenêtre de connexion du navigateur avant tout le reste (on appelle cela l’authentification HTTP « Basic »). Un plan ne peut pas remplir cette fenêtre, mais le projet peut y répondre pour vous :

1. Ouvrez **Réglages du projet**.
2. Activez **Le site demande un mot de passe avant d’afficher quoi que ce soit**.
3. Remplissez l’**Identifiant**.
4. Dans **Mot de passe**, choisissez ou tapez le nom d’un secret, par exemple `SITE_PASSWORD`.
5. Cliquez sur **Enregistrer**, puis donnez une valeur au secret sur la page **Secrets**.

Chaque plan, sur chaque navigateur et appareil, passe alors cette fenêtre.

:::note
Ne mettez pas l’identifiant et le mot de passe dans l’**Adresse du site** (comme dans `https://user:password@…`) : Allgreen le refuse. Utilisez plutôt ce réglage.
:::
