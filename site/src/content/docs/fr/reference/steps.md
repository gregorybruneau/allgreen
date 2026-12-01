---
title: "Toutes les étapes"
description: "Chaque étape et chaque vérification que vous pouvez ajouter à un plan, avec la phrase qu’elle affiche et ce qu’elle fait."
sidebar:
  order: 1
---

Dans l’éditeur de plan, **Ajouter une étape** ouvre un menu en quatre groupes : **Aller quelque part**, **Agir sur la page**, **Vérifier** et **Garder une trace**. Vous pouvez aussi y chercher : tapez « cliquer », « vérifier », « adresse »…

Chaque étape s’affiche ensuite comme une phrase. Les exemples ci-dessous sont ces phrases. Une valeur qui vient d’un secret s’affiche `••••`.

## Aller quelque part

| Étape | Exemple de phrase | Ce qu’elle fait |
| --- | --- | --- |
| **Aller à une page** | Aller à /panier | Ouvre une page du site. Dans **Adresse de la page**, donnez la partie après l’adresse du site, en commençant par `/`. En général la première étape d’un plan. |
| **Revenir en arrière** | Revenir en arrière | Revient à la page précédente, comme le bouton retour du navigateur. |
| **Avancer** | Avancer | Avance de nouveau après un retour en arrière. |
| **Recharger la page** | Recharger la page | Charge la page de nouveau. |
| **Revenir au premier onglet** | Revenir au premier onglet | Après un clic qui a ouvert un nouvel onglet, revient à l’onglet où le plan a commencé. |
| **Attendre que…** | Attendre que l'élément status « Chargement » disparaisse (10 s au plus) | Attend qu’un élément **apparaisse** ou **disparaisse**, pendant 1 à 120 secondes au plus. Mieux qu’attendre une durée fixe. |
| **Attendre un moment** | Attendre 2000 ms | Fait une pause d’une durée fixe, en millisecondes (1000 = 1 seconde, 30000 au plus). Un dernier recours : les autres étapes attendent déjà la page. |

## Agir sur la page

| Étape | Exemple de phrase | Ce qu’elle fait |
| --- | --- | --- |
| **Cliquer** | Cliquer sur le bouton « Ajouter au panier » | Clique sur un élément. **Type de clic** : **Clic simple**, **Double clic** ou **Clic droit**. **Ce que fait le clic** : **Rien de plus**, **Ouvre un nouvel onglet (les étapes suivantes s’y passent)** ou **Télécharge un fichier** (voir [Onglets, boîtes de dialogue et téléchargements](/allgreen/fr/guides/tabs-dialogs-downloads/)). |
| | Double-cliquer sur « Produit B » | Un double clic. |
| | Cliquer sur le lien « Conditions », qui ouvre un nouvel onglet | Un clic qui ouvre un onglet. |
| | Cliquer sur le lien « Facture » et télécharger un fichier dont le nom contient « .pdf » | Un clic qui télécharge un fichier. |
| **Survoler un élément** | Survoler le bouton « Compte » | Passe la souris dessus sans cliquer : menus qui s’ouvrent au survol, infobulles. |
| **Remplir un champ** | Remplir « E-mail » avec « ana@example.com » | Saisit un texte dans un champ. Peut **Utiliser un secret**. Activez **Taper touche par touche (pour les champs qui réagissent à chaque touche)** pour les zones de recherche qui font des suggestions pendant la saisie. Laissé vide, il vide le champ. |
| | Taper « par » dans « Ville » touche par touche | Tapé touche par touche. |
| | Vider « Code promo » | Une valeur vide vide le champ. |
| **Choisir dans une liste** | Sélectionner « France » dans « Pays » | Choisit une option dans une liste déroulante. **Plusieurs options** en choisit plus d’une dans une liste qui le permet. Peut utiliser un secret. |
| **Cocher ou décocher** | Cocher « J’accepte les conditions » / Décocher « Newsletter » | Coche ou décoche une case, ou choisit un bouton radio. |
| **Appuyer sur une touche** | Appuyer sur « Enter » dans « Recherche » | Appuie sur une touche comme `Enter`, `Tab`, `Escape` ou `ArrowDown`, sur la page ou dans un élément donné (**Appuyer dans un élément précis**). |
| **Envoyer un fichier** | Envoyer « cv.pdf » dans « Votre CV » | Envoie un ou plusieurs fichiers par un formulaire. Les fichiers sont gardés dans le projet, pour que le plan les trouve où qu’il s’exécute. |
| **Glisser-déposer** | Glisser « Tâche 1 » sur la région « Terminé » | Glisse un élément et le dépose sur un autre. |
| **Faire défiler jusqu’à un élément** | Faire défiler jusqu’au titre « Contact » | Fait défiler jusqu’à ce que l’élément soit à l’écran. |
| **Faire défiler la page** | Faire défiler la page de 3 écrans vers le bas | Fait défiler **Vers le bas** ou **Vers le haut** de 1 à 20 hauteurs d’écran. |
| **Donner le focus à un élément** | Donner le focus à « E-mail » | Place le curseur dans un élément sans cliquer dessus. |
| **Toucher un élément** | Toucher le bouton « Menu » | Touche un élément du doigt sur un téléphone ou une tablette. Sur un ordinateur, il clique. |
| **Répondre à la prochaine boîte de dialogue** | À la prochaine boîte de dialogue, accepter en répondant « Paris » | Dit comment répondre à la prochaine boîte de dialogue du navigateur : **Accepter (OK)** (avec un **Texte à saisir** facultatif) ou **Refuser (Annuler)**. Placez-la avant le clic qui affiche la boîte de dialogue. |

## Vérifier

Choisissez **Vérifier un élément**, **Vérifier la page** ou **Vérifier un champ**, puis choisissez **Ce qu’on vérifie**.

### Vérifier un élément

La plupart ont **L’inverse (vérifie que ce n’est pas le cas)** : la phrase dit alors « n’est pas », « ne contient pas »…

| Ce qu’on vérifie | Exemple de phrase | Réussit quand |
| --- | --- | --- |
| **est affiché** | Vérifier que « Commande confirmée » est visible | L’élément est visible. La vérification la plus courante. |
| **n’est pas affiché** | Vérifier que l'élément alert « Erreur » n’est pas visible | L’élément est absent ou caché. |
| **est dans la page, même caché** | Vérifier que la région « Panier » est dans la page, même cachée | L’élément existe dans la page, visible ou non. |
| **contient un texte** | Vérifier que l'élément status « Total » contient le texte « 42 € » | Le texte de l’élément contient le texte donné, ou est exactement ce texte (**Exactement ce texte**). |
| **combien il y en a** | Vérifier que 3 éléments correspondent à l'élément article « Produit » | Exactement ce nombre d’éléments correspond (**Combien**, 0 ou plus). |
| **est activé** | Vérifier que le bouton « Payer » est activé | L’élément peut être utilisé. |
| **est désactivé** | Vérifier que le bouton « Payer » est désactivé | L’élément est grisé. |
| **est coché** | Vérifier que « Se souvenir de moi » est coché | La case ou le bouton radio est coché. |
| **est modifiable** | Vérifier que « Nom » est modifiable | On pourrait taper dans le champ. |
| **est vide** | Vérifier que « Recherche » est vide | Le champ, ou l’élément, ne contient rien. |
| **a le focus** | Vérifier que « E-mail » a le focus | Le curseur est dans cet élément. |
| **est à l’écran sans défiler** | Vérifier que le bouton « Acheter » est à l’écran sans défiler | L’élément est visible sans faire défiler. |
| **a un attribut** | Vérifier que le lien « Accueil » a l’attribut « href » à « / » | L’une des propriétés cachées de l’élément (**Attribut**, par exemple `href` pour l’adresse d’un lien ou `alt` pour la description d’une image) a **Sa valeur**. Peut utiliser un secret. |
| **a la même apparence** | Vérifier que l'élément banner « En-tête » a la même apparence que « En-tête » | L’élément a l’apparence qu’il avait quand la référence a été enregistrée (voir plus bas). |

### Vérifier la page

| Ce qu’on vérifie | Exemple de phrase | Réussit quand |
| --- | --- | --- |
| **son adresse** | Vérifier que l’adresse contient /merci | L’adresse de la page contient le texte, ou est exactement ce texte (**Exactement cette adresse**). |
| **son titre** | Vérifier que le titre contient « Paiement » | Le titre (le nom dans l’onglet du navigateur) contient le texte, ou est exactement ce texte (**Exactement ce titre**). |
| **sa dernière boîte de dialogue** | Vérifier que le message de la dernière boîte de dialogue contient « Êtes-vous sûr » | Le message de la dernière boîte de dialogue du navigateur contient le texte (**Son message contient**). |
| **a la même apparence** | Vérifier que la page a la même apparence que « Accueil » (en ignorant 1 zone) | La page, **Ce qui est à l’écran** ou **Toute la page**, a l’apparence qu’elle avait quand la référence a été enregistrée. |

### Vérifier un champ

| Ce qu’on vérifie | Exemple de phrase | Réussit quand |
| --- | --- | --- |
| **sa valeur** | Vérifier que « Code postal » a la valeur « 75001 » | Le champ contient exactement la **Valeur attendue**. **Plusieurs valeurs (une liste à choix multiples)** vérifie chaque choix d’une liste. Peut utiliser un secret. |

### A la même apparence

La première exécution d’une vérification « a la même apparence » enregistre une image comme **référence** (donnez-lui un **Nom de la référence**). Les exécutions suivantes comparent avec elle. Vous pouvez ajouter une **Zone à ignorer** (une date, une publicité, un carrousel) et choisir l’**Exigence** : **Stricte : exactement pareil**, **Normale** ou **Souple**. Quand l’apparence a changé exprès, ouvrez l’échec et cliquez sur **Accepter la nouvelle apparence** (ou **Accepter toutes les nouvelles apparences** dans le rapport). Voir [Vérifications d’apparence](/allgreen/fr/guides/looks/).

## Garder une trace

| Étape | Exemple de phrase | Ce qu’elle fait |
| --- | --- | --- |
| **Prendre une capture d’écran** | Prendre une capture de toute la page « Panier plein » | Prend une image, affichée dans le rapport pour chaque navigateur et appareil. **Ce qu’on capture** : **Ce qui est à l’écran**, **Toute la page** ou **Un seul élément**. |

## L’élément sur lequel agit une étape

La plupart des étapes agissent sur un élément. Vous le décrivez avec **Le reconnaître à** (son type et son nom, son libellé, son texte visible…), et vous pouvez le préciser avec **Lequel**, **Le dernier**, **Qui contient le texte**, **Chercher seulement dans une zone** ou **Où est-il ?** (un cadre intégré). Voir [le guide sur les éléments](/allgreen/fr/guides/elements/).
