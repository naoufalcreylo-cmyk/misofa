# Guide de mise à jour du site MISOFA

Ce guide explique comment modifier le site au quotidien, sans toucher au code. Tout se fait dans l'administration Shopify.

## 1. Les réglages généraux

*Boutique en ligne > Thèmes > Personnaliser*, puis l'icône ⚙ **Paramètres du thème**.

| Groupe | Ce qu'on y règle |
|---|---|
| Logo et favicon | Le logo foncé (fond transparent) et sa largeur sur ordinateur et sur mobile. Sans logo chargé, le thème utilise le logo MISOFA fourni. |
| Couleurs | Le site est blanc. Gardez un fond blanc et un texte noir. « Fond des photos produit » est le gris très clair derrière les photos. |
| Typographie | Une seule famille : Mona Sans (titres en 500, texte en 400), choisie dans la bibliothèque de polices Shopify. N'ajoutez pas d'autre police. |
| Cartes produit | Format des photos (4:3 par défaut), deuxième photo au survol, famille, dimensions, pourcentage de remise. |
| Contact et showroom | Numéro WhatsApp, début du message WhatsApp, téléphone, e-mail, adresse, horaires, lien Google Maps. **Ces informations s'affichent partout** : menu mobile, fiche produit, page Showroom, pied de page. |
| Réseaux sociaux | Liens Instagram, TikTok, Facebook. Un lien vide n'est pas affiché. |
| Page produit | Textes « Livraison et installation » et « Entretien » communs à tous les produits. **Vides par défaut** : n'écrivez que des conditions réellement appliquées (délais, zones, frais). |
| Panier | Ouvrir le panier latéral ou la page panier après un ajout ; activer la note de commande. |

## 2. La page d'accueil

Dans *Personnaliser*, sur la page d'accueil, chaque bloc se modifie dans la colonne de gauche.

1. **Grande image** : photo paysage pleine largeur, texte en bas à gauche (surtitre, titre, un lien, un second facultatif), assombrissement réglable, légende « En photo » avec lien vers la pièce photographiée. Réglez le **point focal** de la photo (*Contenu > Fichiers*) pour garder la pièce visible sur mobile ; une photo mobile distincte est possible. Photo de 2000 px de large conseillée.
2. **Explorer les collections** : jusqu'à 8 raccourcis (collection, libellé court, photo). Utilisez des photos détourées sur **fond blanc**, toutes au même format (les fichiers `dept-…jpg` fournis font 1200 × 900 px). Un rayon dont la collection est vide n'est pas affiché.
3. **Pièces à la une** (section utilisée 4 fois : « La sélection MISOFA », « Le salon, selon vos envies », « Pour la chambre », « Les pièces qui complètent l'intérieur »). Réglages :
   - **Composition** : *Grille* (4 colonnes), *Collections en ligne, puis grille*, *Collections en colonne, grille à côté*, ou *Photo d'intérieur et 4 pièces*.
   - **Pièces choisies une à une** (jusqu'à 12), ou à défaut les premières pièces d'une collection. **Ne choisissez pas une pièce déjà présente dans une autre section de la page.**
   - **Blocs Collection** : un lien vers une collection, avec le nombre de modèles et le prix « À partir de », calculés automatiquement. Une collection vide n'est jamais affichée.
   - **Photo d'intérieur** et **Pièce visible sur la photo** : la légende « En photo : … » ne doit nommer que la pièce réellement photographiée.
   - N'appelez pas une sélection « meilleures ventes » sans chiffres de ventes.
4. **Autour de la table** (section *Composer un intérieur*) : la photo de la salle à manger avec des points cliquables, et à côté les mêmes pièces en cartes, marquées « Sur la photo ». **Ne placez un point que sur un produit réellement présent sur la photo.** Les blocs *Autre pièce* ajoutent des pièces hors photo (sans étiquette) ; les blocs *Lien collection* affichent les boutons Tables à manger, Chaises, Buffets. Laissez cochée la mention « Chaque pièce est vendue séparément ».
5. **Showroom** : voir ci-dessous.
6. **Conseils avant l'achat** (en bas de page) : des questions dépliables. Elles contiennent des **conseils généraux** (mesurer la pièce, l'accès, la taille de table…), pas des engagements de MISOFA. N'y écrivez une promesse (délai, livraison, garantie) que si elle est confirmée. L'encadré « Avec MISOFA » renvoie vers WhatsApp et le téléphone.
7. **Showroom** (avant les conseils) : titre et texte, une grande photo, puis trois colonnes : adresse et itinéraire, horaires, demander conseil (WhatsApp, téléphone, e-mail). Les coordonnées viennent des Paramètres du thème.

Les sections *Composition éditoriale* et *Pièce en vue* existent toujours : vous pouvez les rajouter avec *Ajouter une section*.

Le **bandeau d'information** (en haut de toutes les pages) se modifie dans l'en-tête.

**En-tête** : ligne 1 = logo, champ de recherche « Que recherchez-vous ? », compte (si les comptes clients sont activés) et panier ; ligne 2 = rayons du menu principal (avec menu déroulant) puis le menu secondaire. Les menus déroulants affichent **uniquement du texte**, sur un panneau blanc opaque aligné sous le rayon, puis un lien « Voir tout le salon » (ou « Voir toute la chambre »…). Leur taille suit le nombre de liens. Pour **regrouper** des liens en colonnes titrées (Salon : « Salons & assises » et « Tables & meubles »), glissez les collections sous un lien intermédiaire dans le menu principal : ce lien devient le titre de la colonne. Sur mobile, chaque rayon se déplie en liste, avec les mêmes titres de groupe.

**Photos des produits** : les fiches importées utilisent des photos sur fond blanc au format 4:3 (fichiers `white-…jpg`, voir docs/02). Pour un nouveau produit, utilisez de préférence une photo studio détourée sur fond blanc, la pièce entière, sans coupe.

## 3. Les produits

*Produits > [un produit]*.

- **Titre** : famille et modèle, par exemple « Table à manger ZENITH ». Le site affiche en grand le métachamp *Modèle* (ZENITH).
- **Prix** : le prix de vente. **Prix avant réduction** : le prix initial, seulement s'il est plus élevé. Le pourcentage affiché est calculé automatiquement.
- **Tailles** : une option « Dimensions », avec une valeur par taille (par exemple `220*110 CM`). Le site l'affiche « 220 × 110 cm ». **Une option qui n'a qu'une seule valeur n'est pas affichée comme un choix** : la dimension apparaît sous le titre, sans bouton à cliquer. Associez à chaque taille sa photo (« Image de la variante ») : elle s'affiche quand le client choisit la taille.
- **Photos** : la première est celle des listes. Les photos studio sur fond clair donnent le rendu le plus net. Pour éviter le flou, envoyez des photos d'au moins 1600 px.
- **Métachamps** (bas de la fiche) : Modèle, Dimensions, Places, Configuration, Matières, Revêtement, Finition, Entretien, Livraison. **Une ligne vide n'est jamais affichée.** Remplissez-les seulement avec des informations confirmées.
- **Rupture** : quand le suivi des stocks est activé et la quantité à 0, le bouton devient « Épuisé » et la carte affiche « Épuisé ».
- **Statut** : *Brouillon* tant qu'une fiche est incomplète ; *Actif* pour la publier.

**Ajouter un produit à une collection** : il suffit de choisir le bon **Type de produit** (par exemple « Table basse »). Les collections se remplissent automatiquement.

## 4. Les menus

*Boutique en ligne > Navigation*.

- **Menu principal** : les univers (Salon, Salle à manger…) et, en dessous, leurs collections. Glissez un lien sous un autre pour en faire un sous-lien. Un lien vers une collection vide est masqué automatiquement.
- **Menu secondaire** : L'univers MISOFA, Showroom, Contact.
- Ne renommez pas le menu principal : son identifiant doit rester `main-menu`.

## 5. Les filtres et les pièces associées

- **Filtres des collections** : application *Search & Discovery > Filtres*. Un filtre qui ne permet pas de trier (une seule valeur) n'est pas affiché.
- **Pièces associées** (« Pour compléter » sur la fiche produit) : *Search & Discovery > Recommandations de produits > Produits complémentaires*.

## 6. Mettre à jour le catalogue depuis le tableau

Quand le tableau Google Sheets est complété, l'équipe technique suit la procédure du document `02-catalogue-import.md` :

1. Elle régénère le fichier d'import et le rapport de changements.
2. Les nouveaux produits incomplets arrivent en **brouillon**.
3. Rien n'est supprimé automatiquement.

**Dans le tableau**, pour éviter les erreurs :
- une ligne = une taille ;
- le même nom de modèle pour toutes les tailles ;
- le prix promo toujours inférieur au prix initial ;
- une photo propre à chaque produit.
