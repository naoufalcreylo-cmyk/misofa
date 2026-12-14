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
2. **Rayons** : jusqu'à 8 raccourcis (collection, libellé court, photo détourée sur fond blanc). Un rayon dont la collection est vide n'est pas affiché.
3. **Composition éditoriale** : une grande photo d'intérieur et deux plus petites, chacune liée à une collection.
4. **La sélection MISOFA** : un onglet par collection (10 pièces au maximum par onglet). L'ordre des pièces est celui de la collection.
5. **Pièce en vue** : deux photos et un texte sur une pièce, plus la liste des produits mis en avant.
6. **Composer un intérieur** : une photo d'ambiance et des points cliquables. Pour chaque point, choisissez le produit et sa position (X et Y en % de la photo). **Ne placez un point que sur un produit réellement présent sur la photo.**
7. **Showroom et conseil** : photo, puis trois blocs séparés : *Visiter* (adresse, horaires, itinéraire), *Demander conseil* (WhatsApp, téléphone, e-mail) et *Acheter*. Les coordonnées viennent des Paramètres du thème.

Le **bandeau d'information** (en haut de toutes les pages) se modifie dans l'en-tête.

**En-tête** : ligne 1 = logo, champ de recherche « Que recherchez-vous ? », compte (si les comptes clients sont activés) et panier ; ligne 2 = rayons du menu principal (avec menu déroulant) puis le menu secondaire. Le réglage « Rayons affichés en vignettes » (par défaut `salon`) choisit les rayons dont le menu déroulant montre des photos ; les autres s'affichent en colonnes de texte.

## 3. Les produits

*Produits > [un produit]*.

- **Titre** : famille et modèle, par exemple « Table à manger ZENITH ». Le site affiche en grand le métachamp *Modèle* (ZENITH).
- **Prix** : le prix de vente. **Prix avant réduction** : le prix initial, seulement s'il est plus élevé. Le pourcentage affiché est calculé automatiquement.
- **Tailles** : une option « Dimensions », avec une valeur par taille (par exemple `220*110 CM`). Le site l'affiche « 220 × 110 cm ». Associez à chaque taille sa photo (« Image de la variante ») : elle s'affiche quand le client choisit la taille.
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
