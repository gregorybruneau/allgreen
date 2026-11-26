import type en from './en.js'

// French typography: a non-breaking space ( ) before « : ; ? ! » and inside « ».

/** French interface messages. */
export default {
  app: { tagline: 'Des tests en langage clair pour votre site' },
  nav: {
    label: 'Navigation principale',
    plans: 'Plans',
    runs: 'Exécutions',
    project: 'Projet',
    secrets: 'Secrets',
  },
  settings: { language: 'Langue', theme: 'Thème' },
  common: {
    save: 'Enregistrer',
    loading: 'Chargement…',
    failed: 'Un problème est survenu : {message}',
  },
  conflict: {
    title: 'Modifié ailleurs',
    text: 'Ceci a été modifié sur le disque depuis son ouverture. Rechargez pour voir la nouvelle version ; vos modifications non enregistrées seront perdues.',
    reload: 'Recharger',
  },
  later: {
    plans: 'Vos plans de test apparaîtront ici.',
    runs: 'Les exécutions passées apparaîtront ici.',
  },
  project: {
    title: 'Projet',
    intro: 'Le site testé, et les navigateurs et appareils sur lesquels chaque plan s’exécute.',
    name: 'Nom du projet',
    baseUrl: 'Adresse du site',
    baseUrlHelp: 'Chaque plan part de cette adresse, par exemple https://boutique.exemple.fr',
    browsers: 'Navigateurs',
    browsersHelp: 'Safari = WebKit : le moteur sur lequel Safari est construit.',
    devices: 'Appareils',
    devicesHelp: 'Téléphones et tablettes : émulation, pas un vrai téléphone.',
    devicesPlaceholder: 'Choisir des appareils',
    basicAuth: 'Le site demande un mot de passe avant d’afficher quoi que ce soit',
    basicAuthHelp:
      'Une fenêtre de connexion du navigateur, fréquente sur les sites de test (Basic Auth).',
    username: 'Identifiant',
    passwordSecret: 'Mot de passe',
    passwordSecretHelp:
      'Le secret qui contient le mot de passe. Donnez-lui une valeur dans la page Secrets.',
    passwordSecretPlaceholder: 'Choisir ou saisir un nom de secret',
    loginPlan: 'Plan de connexion',
    loginPlanHelp: 'S’exécute avant les autres plans, pour qu’ils démarrent connectés.',
    none: 'Aucun',
    saved: 'Projet enregistré',
    notSaved: 'Le projet n’a pas été enregistré :',
    broken: 'Le fichier du projet a des problèmes à corriger avant de pouvoir le modifier ici :',
    unreadable:
      'Le fichier n’est pas écrit correctement (peut-être modifié à la main)\u00a0: corrigez-le ou restaurez une copie précédente.',
    invalid: {
      name: 'Saisissez un nom de 1 à 120 caractères.',
      baseUrl:
        'Saisissez une adresse web complète commençant par http:// ou https://, sans identifiant ni mot de passe.',
      browsers: 'Choisissez au moins un navigateur.',
      devices: 'Choisissez au moins un appareil connu.',
      username: 'Saisissez l’identifiant.',
      passwordSecret:
        'Utilisez des majuscules, des chiffres et des tirets bas, en commençant par une lettre (par exemple SITE_PASSWORD).',
      loginPlan: 'Choisissez un plan existant.',
    },
  },
  secrets: {
    title: 'Secrets',
    intro:
      'Les mots de passe et autres valeurs privées utilisés par vos plans. Ils restent sur cet ordinateur, dans un fichier jamais partagé, et ne sont plus jamais affichés une fois enregistrés.',
    empty:
      'Aucun secret pour l’instant. Un secret apparaît ici dès qu’un plan ou le projet en utilise un.',
    isSet: 'Valeur enregistrée',
    unset: 'Pas encore de valeur',
    newValue: 'Nouvelle valeur pour {name}',
    placeholder: 'Nouvelle valeur',
    set: 'Définir',
    clear: 'Effacer',
    saved: '{name} enregistré',
    cleared: '{name} effacé',
  },
  init: {
    title: 'Créer votre projet',
    intro:
      'Ce dossier n’a pas encore de projet Allgreen. Donnez-lui un nom et l’adresse du site à tester : un premier plan qui vérifie la page d’accueil est ajouté pour vous.',
    create: 'Créer le projet',
    created: 'Projet créé',
  },
} satisfies typeof en
