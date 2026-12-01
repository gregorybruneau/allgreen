---
title: Ce que voit l’IA
description: Exactement ce qu’Allgreen donne à une app d’IA, ce qu’il ne donne jamais, et où cela va.
sidebar:
  order: 6
---

Allgreen ne donne à l’IA que ce que renvoient ses [outils](/allgreen/fr/ai/tools/). Cette page en fait la liste, pour que vous décidiez quoi connecter.

## Ce que reçoit l’IA

- **Vos projets :** le dossier de chaque projet, son nom et l’adresse de son site. Le dossier part de votre dossier personnel, écrit `~` (par exemple `~/Documents/AllGreen/Boutique`, ou `~\Documents\AllGreen\Boutique` sous Windows) : votre nom d’utilisateur n’atteint donc pas le fournisseur de l’IA. Un dossier hors de votre dossier personnel est montré en entier.
- **Les réglages d’un projet :** l’adresse de son site, ses navigateurs, ses appareils et son plan de connexion.
- **Vos plans, en entier :** chaque étape, avec ce qu’elle tape, les éléments sur lesquels elle agit et les adresses qu’elle visite, et chaque étape sous forme de phrase en anglais.
- **Les noms de vos secrets**, et si chacun a une valeur.
- **Les résultats des exécutions :** chaque plan sur chaque navigateur et appareil, réussi ou en échec, l’étape en échec et la raison en langage clair. Pour une erreur inattendue, les premières lignes des détails de l’erreur, avec votre dossier de projet et votre dossier personnel retirés des chemins.
- **Les captures**, quand l’IA les demande : celles prises par une étape « Prendre une capture d’écran », et la capture prise quand une étape a échoué. Elles montrent la page telle qu’elle était, avec tout ce que votre site affichait.
- **L’emplacement des vidéos et des traces**, sous forme de chemins dans les exécutions du projet. Pas les fichiers eux-mêmes.

Quand l’IA lit un plan, les phrases de ses étapes sont en anglais. Les raisons des échecs aussi ; le nom de l’étape en échec suit la langue dans laquelle l’exécution a été lancée (dans l’application de bureau, la langue de l’application).

## Ce que l’IA ne reçoit jamais

- **La valeur d’un secret.** Aucun outil n’en lit ni n’en définit. Un plan ne contient que le nom du secret, écrit `{{NAME}}`. Les raisons des échecs et les messages d’erreur sont débarrassés de la valeur des secrets avant que l’IA ne les reçoive. Quand une exécution a besoin d’un secret sans valeur, l’IA est invitée à vous demander de le définir dans la page **Secrets**.
- **Les vidéos et les traces.** L’IA peut seulement vous dire où elles se trouvent.
- **Les sessions de connexion enregistrées.** Le dossier d’exécution contient aussi la session connectée du plan de connexion ; l’IA ne peut lire que les captures citées par le rapport.
- **Les autres dossiers.** L’IA n’atteint que les projets que vous avez autorisés : la liste des projets de l’application dans l’application de bureau, ou les dossiers indiqués en ligne de commande.

:::caution[Ce que les secrets ne protègent pas]
- **Une valeur tapée en clair dans un plan** fait partie du plan, et l’IA la lit. Utilisez un secret pour tout ce qui est privé. Voir [Secrets et connexion](/allgreen/fr/write/sign-in-and-secrets/).
- **Une capture montre ce que montre la page.** Un champ de mot de passe affiche des points, mais un secret tapé dans un champ ordinaire peut se lire sur une capture, tout comme ce que la page affiche d’autre, par exemple le nom d’un client.
:::

## Dans l’application de bureau, l’IA peut ajouter des dossiers

Avec l’application de bureau, l’IA peut créer un projet (`create_project`), ou ajouter un dossier qui contient déjà un projet (`add_project`), mais seulement dans votre dossier personnel et hors des dossiers cachés (ceux dont le nom commence par un point, comme `.ssh` ou `.config`). Pour tout autre dossier, l’IA doit vous demander de l’ouvrir dans l’application ; les dossiers que vous ouvrez vous-même dans l’application ne sont pas limités. Le dossier apparaît alors dans la liste de l’application, et l’IA peut l’utiliser comme les autres. Vérifiez la liste des projets de l’application si vous ne l’avez pas demandé.

## Où cela va

Allgreen lui-même n’envoie rien sur internet : il ne parle qu’à l’app d’IA, sur votre ordinateur.

**Ce que lit l’IA part chez son fournisseur.** Votre app d’IA envoie ce que renvoient les outils (plans, résultats, captures et chemins de dossiers) au service d’IA qu’elle utilise, selon les conditions de ce service, comme pour tout ce que vous lui montrez. Si un projet ne doit pas quitter votre ordinateur, n’y connectez pas d’IA : en ligne de commande, laissez-le hors des dossiers `--project` ; dans l’application de bureau, l’IA atteint chaque projet de la liste de l’application.

Voir aussi [Sécurité et confidentialité](/allgreen/fr/security/overview/).
