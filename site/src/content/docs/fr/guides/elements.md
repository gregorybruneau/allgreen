---
title: "Trouver le bon élément"
description: "Dites à Allgreen sur quel bouton, lien, champ ou texte agit une étape, pour qu’il le trouve à chaque fois."
sidebar:
  order: 2
---

La plupart des étapes agissent sur un **élément** de la page : un bouton sur lequel cliquer, un champ à remplir, un texte à vérifier. Sous **L’élément**, vous dites à Allgreen comment le reconnaître, comme vous le décririez à un collègue : « le bouton **Se connecter** », « le champ avec le libellé **E-mail** ».

![Une étape ouverte avec les champs de son élément](../../../../assets/screens/fr/step-fields.png)

## Laissez Allgreen remplir : « Choisir dans la page »

Le plus rapide : choisissez **Choisir dans la page**. Une fenêtre de navigateur s’ouvre sur la page où agit l’étape (la page de la dernière étape **Aller à une page** avant elle). Cliquez sur l’élément dans cette fenêtre : Allgreen la ferme et remplit les champs pour vous. Choisissez **Annuler** pour abandonner.

Le premier clic dans cette fenêtre choisit l’élément. Un élément qui n’apparaît qu’après d’autres clics (un menu ouvert, un formulaire rempli) est plus facile à décrire vous-même.

Si Allgreen dit qu’il ne sait pas encore désigner cet élément, décrivez-le vous-même dans les champs, comme ci-dessous.

## Le reconnaître à

Choisissez une façon dans **Le reconnaître à** :

| Façon | À utiliser pour | Exemple |
| --- | --- | --- |
| **Son type et son nom** | Boutons, liens, titres, cases à cocher… Dans **Type d’élément**, choisissez le type ; dans **Nom affiché**, tapez son texte visible ou son libellé. | Type **Bouton**, nom `Ajouter au panier` |
| **Son libellé** | Un champ de formulaire, par le libellé affiché à côté. | `E-mail` |
| **Son texte visible** | N’importe quel texte de la page : un message, un prix, un titre. | `Commande confirmée` |
| **Son texte indicatif (dans le champ vide)** | Un champ sans libellé, par le texte gris qu’il affiche quand il est vide. | `Rechercher dans la boutique` |
| **Sa description d’image (texte alternatif)** | Une image, par la description écrite pour les personnes qui ne peuvent pas la voir. | `Logo de l’entreprise` |
| **Son infobulle** | Un élément, par le petit texte qui s’affiche quand la souris reste dessus. | `Fermer` |
| **Son identifiant de test (donné par les développeurs)** | Un élément que vos développeurs ont marqué pour les tests. Demandez-leur l’identifiant. | `checkout-button` |
| **Son code dans la page (avancé)** | Le dernier recours, quand rien d’autre ne désigne l’élément. Demandez à un développeur. | `#cart .total` |

Les types les plus courants sont en tête de **Type d’élément** : Bouton, Lien, Champ de texte, Case à cocher, Bouton radio, Liste déroulante, Titre, Région, Fenêtre, Navigation, Image, Élément de liste. **Autres types** a les autres.

Avec **Son type et son nom**, vous pouvez laisser **Nom affiché** vide pour accepter n’importe quel nom : par exemple, « la fenêtre », quel que soit son titre.

### Texte exact uniquement

Par défaut, le texte que vous tapez n’a besoin d’être qu’une **partie** du texte de l’élément, et les majuscules ne comptent pas : `ajouter au panier` trouve un bouton nommé « Ajouter au panier (2) ». Cochez **Texte exact uniquement** quand tout le texte doit correspondre, majuscules comprises.

## Quand plusieurs éléments correspondent

Une page a souvent plusieurs boutons « Ajouter au panier ». Si plus d’un élément correspond, l’étape échoue et le rapport dit combien correspondaient. Dites lequel vous voulez :

- **Lequel** : `1` pour le premier, `2` pour le deuxième, dans l’ordre de la page.
- **Le dernier** : le dernier d’entre eux, quel que soit leur nombre.
- **Qui contient le texte** : celui qui contient un texte quelque part à l’intérieur. Utile pour les lignes et les cartes : le bouton « Retirer » **de la ligne qui contient** « Mug bleu ».
- **Chercher seulement dans une zone** : chercher seulement à l’intérieur d’un autre élément, comme une région, un formulaire, une fenêtre ou une carte produit. Vous décrivez la zone de la même façon qu’un élément. Une zone peut elle-même être dans une autre zone, jusqu’à trois niveaux. **Retirer la zone** l’enlève.

La phrase de l’étape montre votre choix, par exemple : Cliquer sur le 2e bouton « Ajouter au panier » dans la région « Produit B ».

## Où est-il ? (cadres intégrés)

Certaines parties d’une page sont une autre page intégrée à l’intérieur : un formulaire de paiement, une carte, un lecteur vidéo. Allgreen ne peut pas voir dedans à moins que vous ne le disiez. Dans **Où est-il ?** :

- **Dans la page** : le cas habituel.
- **Dans un cadre intégré, par son titre** : tapez le **Titre du cadre**.
- **Dans un cadre intégré, par sa position** : tapez **Quel cadre (1 = le premier de la page)**.

## Conseils pour des étapes qui continuent de marcher

Un plan devrait encore réussir quand le site change un peu. Choisissez la façon de reconnaître un élément qu’utiliserait un visiteur, parce que c’est elle qui change le moins :

- Préférez **Son type et son nom** et **Son libellé**. Ils suivent ce qu’un visiteur voit et lit.
- Utilisez **Son texte visible** pour les messages et le contenu, pas pour les boutons (un texte peut apparaître à plusieurs endroits).
- Utilisez **Son identifiant de test** quand vos développeurs en ajoutent : ils sont faits pour rester les mêmes.
- Évitez **Son code dans la page (avancé)** : il casse quand les développeurs changent la mise en page, même si rien de visible n’a changé.
- Évitez **Lequel** quand vous le pouvez : les positions changent quand du contenu est ajouté. **Qui contient le texte** ou **Chercher seulement dans une zone** durent en général plus longtemps.
- Gardez des noms courts et stables. `Ajouter au panier` dure plus longtemps que `Ajouter au panier – plus que 3 !`.

:::tip
Si une étape échoue avec « Aucun élément ne correspond », ouvrez la capture de l’échec : le texte diffère peut-être un peu (une faute de frappe, d’autres mots), ou l’élément est peut-être dans un cadre intégré.
:::
