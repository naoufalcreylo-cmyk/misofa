# 10 — Refonte 360 « Cadre » (21 décembre 2026)

Thème de travail sur la boutique : **MISOFA — refonte 360 (brouillon)**, id `169060270318`, non publié.
Sauvegarde intacte du thème en ligne : **MISOFA — sauvegarde avant refonte (21/12)**, id `169060237550`, plus une copie locale des 77 fichiers dans `backups/live-theme-2026-12-21/` (non versionnée).
Branche git : `refonte-360`. Le thème publié `misofa-theme` (id `169058173166`) n’a pas été modifié par cette refonte.

## Idée directrice

Le logo MISOFA est un nom posé dans un double carré décalé. Les fiches produit de la boutique contiennent souvent un plan coté (96 images « dimensions »). La refonte part de ces deux éléments propres à la marque :

- **le cadre décalé** : les grandes photos d’intérieur sont posées dans un filet fin décalé, comme le second carré du logo ;
- **la cote** : les surtitres, les dimensions des cartes et de la fiche produit sont précédés d’un petit trait de cote |—| ;
- **la mesure comme argument** : le titre d’ouverture « L’intérieur, à la juste mesure. » et le bandeau « Choisir une pièce, c’est d’abord la mesurer. » renvoient à des faits vérifiables (dimensions et plan coté sur la fiche, showroom, conseil WhatsApp).

Palette (Paramètres du thème > Couleurs) : pierre `#EFEAE1` (fond), encre `#1D1A16` (texte), lin `#EAE4D8` (surfaces), noyer `#7A4A2A` (accent, contraste 6:1 sur la pierre), charbon `#23201C` (bandeaux, pied de page). Les photos produit restent sur fond blanc, comme elles ont été prises.
Typographie : Fraunces (titres, noms de pièces), Mona Sans (navigation, prix, informations).

## Constats avant la refonte (vérifiés sur la boutique)

| Constat | Où |
|---|---|
| Interface entièrement blanche, une seule famille de police : impression de thème générique | toutes les pages |
| Badge noir « −xx % » sur presque toutes les cartes (217 produits sur 240 ont un prix barré) : effet site de promotions | cartes |
| Première image : photo du showroom avec étiquettes de prix visibles | accueil |
| Débordement horizontal de la page collection sur mobile (liste de tri trop large) | collections, 390 px |
| Collections sans image ni description, toutes triées « Alphabétique A→Z » : la collection Salon commence par des canapés | collections |
| Le plan coté du produit n’apparaît que comme dernière vignette de la galerie | fiche produit |
| La section « Pour compléter » ne s’affichait jamais : les familles de la boutique sont au pluriel (« Chaises », « Lits »), le thème attendait le singulier | fiche produit |
| Trois photos sans texte alternatif (axe : image-alt) | accueil, showroom |
| Catalogue : descriptions d’une ligne (« Salon Karen. Dimensions : 380*310 CM. »), aucune matière, aucun métachamp, une seule variante par produit, photos 1000 px, aucune vidéo | données produit |

## Références étudiées

Lues : Sketch Design, Poliform, Minotti (fiche produit non chargée : grille en JavaScript), B&B Italia, Gandía Blasco (fiche non lue), Muuto, Ferm Living (accueil seulement), Audo Copenhagen (accueil seulement).
**Inaccessibles** : Cassina (403), Kave Home (429), Sancal (403), pages catégories et produit de Ferm Living et Audo (429). Elles n’ont pas été analysées.

Principes retenus et adaptation :

- *Sketch Design* : conseil WhatsApp avec message prérempli, informations de magasin proches de l’achat → bouton WhatsApp avec le nom et le lien du produit (déjà présent), repères showroom et WhatsApp dans l’ouverture.
- *Poliform, Minotti* : entrée par univers de vie → « Choisir par pièce », un index numéroté comme la légende d’un plan, avec une photo d’intérieur réelle par pièce.
- *B&B Italia, Muuto* : informations techniques regroupées et lisibles → bloc « Plan coté » sur la fiche, à côté des caractéristiques ; rien n’est affiché quand l’information manque.
- *Gandía Blasco, Audo* : rapport entre pièce et architecture → cadre décalé, fond pierre, bandeau charbon.
- *Ferm Living, Muuto* : prix et remises visibles mais calmes → remise en texte noyer, sans pastille noire.

Rien n’a été copié : ni textes, ni photos, ni mises en page.

## Ce qui a changé, par page

**Système** — `assets/misofa-cadre.css` (nouvelle couche, chargée après `misofa.css` : la retirer de `layout/theme.liquid` suffit pour revenir à l’ancien rendu), nouvelles couleurs `color_accent` et `color_deep`, Fraunces pour les titres, boutons à angles nets, focus clavier en noyer.

**En-tête** — fond pierre translucide, bandeau d’annonce charbon, menu déroulant aux titres de groupe en Fraunces. La structure (méga-menu groupé, accordéons mobiles, recherche prédictive) est conservée.

**Accueil** — ordre : Ouverture cadrée (ORLANDO + VIERA) › Choisir par pièce (5 pièces, comptes réels) › La sélection MISOFA › Bandeau « La juste mesure » (charbon, 3 repères, photo DIVANO L) › Le salon, selon vos envies › Autour de la table (scène à points) › Pour la chambre › Les bonnes affaires › Les pièces qui complètent l’intérieur › Showroom › Avant de commander.

**Collections** — en-tête éditorial : surtitre (rayon parent ou nombre de pièces), grand titre, texte court, photo d’intérieur dans le cadre décalé avec la pièce visible nommée. Les visuels sont des blocs du thème (« Visuel de collection ») : les collections de la boutique ne sont pas modifiées. Configurés : Salon, Salons d’angle, Salle à manger, Chaises, Chambre, Lits, Rangements, Buffets, Tables basses. Filtres, tri, filtres actifs et pagination inchangés ; liste de tri corrigée sur mobile.

**Fiche produit** — nouveau bloc « Plan coté » (repère l’image dont le nom contient « dimension »), cliquable vers le zoom ; titre en Fraunces, dimensions précédées de la cote ; « Pour compléter » fonctionne avec les familles de la boutique.

**Cartes produit** — plaque blanche à filet, nom en Fraunces, dimensions en cote, remise en texte noyer.

**Panier, recherche, pages** — mêmes composants (plaques, filets, champs), pied de page charbon avec logo clair.

## Images

Utilisées (photos réelles du showroom MISOFA, non modifiées, jamais agrandies au-delà de leur taille) :

| Emplacement | Fichier | Pièce visible |
|---|---|---|
| Ouverture, photo principale | site-15686_1.jpg | salon ORLANDO |
| Ouverture, seconde photo | site-15652_1.jpg | salon VIERA |
| Par pièce : Salon / Salle à manger / Chambre / Rangements | site-15652_2 / site-15591_3 / site-16195_4 / site-15785_1 | VIERA / ZENITH + CLARA / CLOUD / bibliothèque |
| Par pièce : Décoration | image de la collection (coussin, sur blanc) | — |
| Bandeau « La juste mesure » | site-15660_1.jpg | salon DIVANO L |
| En-têtes de collection | site-15677_1, 15701_1, 15591_3, 15423_1, 16195_4, 16195_2, 15994_1, 15944_1, 15660_2 | BETTY, ME TIME, ZENITH/CLARA, WARREN, CLOUD, CLOUD, ABELIA, CALYRA, DIVANO L |

**Aucune image n’a été générée** : aucun outil de génération d’images n’était disponible dans cet environnement.

### Images à produire (briefs et prompts)

Règle commune : les images générées ne servent qu’aux ambiances ; elles ne doivent jamais être présentées comme la photo d’un produit vendu. Pour un produit réel, seule une photo (ou une retouche dont la fidélité est vérifiée) est acceptable.

1. **Ouverture paysage 2400 × 1600** — remplacerait le carré 1254 px.
   Photographie (de préférence au showroom, sur pied, lumière de fin d’après-midi) : un salon MISOFA de face, mur en noyer ou enduit chaux, sol pierre claire, aucune étiquette de prix, 30 % d’espace libre à gauche pour le texte.
   Prompt d’ambiance (sans meuble identifiable) : *« Interior architecture photograph, Casablanca apartment living room, warm limestone floor, lime-plaster wall and walnut panelling, late afternoon sun through tall windows casting soft long shadows, empty foreground left third, muted stone and ink palette with a single terracotta accent, 35mm lens at eye level, editorial furniture-magazine style, no people, no text, no logos »*.
2. **Une photo d’intérieur par pièce, 1600 × 2000 (4:5)** — pour l’index « Par pièce » et les en-têtes de collection : salon, salle à manger, chambre, rangements, décoration (coussins posés sur un canapé MISOFA). À réaliser au showroom, sans étiquettes de prix, cadrage vertical.
3. **Détails de matière, 1200 × 1500** — tissu bouclé, velours, noyer, plateau céramique, pris à la lumière rasante, pour un futur bloc « Matières » ; à ne publier qu’avec le nom réel de la matière, fourni par MISOFA.
   Prompt d’ambiance : *« Macro photograph of a walnut wood surface with fine grain next to a textured bouclé upholstery fabric, raking natural light from the left, shallow depth of field, warm neutral palette, no objects, no text »*.
4. **Photos produit plus grandes** : les photos actuelles font 1000 px ; 2000 px permettraient un zoom réellement utile.

## Réglages disponibles dans l’éditeur

- Paramètres du thème > Couleurs : pierre, encre, secondaire, filets, lin, fond photo, **accent noyer**, **bandeaux charbon** ; Typographie : polices et échelle.
- Section **Ouverture cadrée** : deux photos, surtitre, titre, texte, deux boutons, légendes, jusqu’à 3 repères (blocs).
- Section **Index des pièces** : surtitre, titre ; blocs Pièce (collection, nom, ligne de description, photo). Une collection vide est masquée.
- Section **Bandeau de marque** : fond charbon ou lin, surtitre, titre, texte, photo + légende ; jusqu’à 4 repères (titre, texte, lien).
- Section **Collection** : blocs **Visuel de collection** (collection, photo, pièce visible, texte court).
- Fiche produit : bloc **Plan coté** (titre, note), à déplacer ou masquer comme les autres blocs.

## Tests réellement effectués (thème brouillon, boutique réelle)

- `node tools/validate-theme.js` : 0 erreur, 0 avertissement. Shopify a accepté les 81 fichiers (aucun refus de schéma).
- Parcours (navigateur Chrome, boutique réelle, thème brouillon) — 21/21 réussis : tri par prix (ordre vérifié), filtre appliqué (`filter.v.availability`), lien d’effacement, plan coté affiché, panier latéral à l’ajout, quantité +1, suppression, panier vide, bouton de commande sur la page panier, recherche prédictive (3 produits pour « table »), page de résultats, recherche sans résultat, index des pièces au survol, menu mobile, sous-menu Salon, fermeture par Échap, absence de débordement horizontal à 390 px, aucune erreur JavaScript.
- Accessibilité (axe-core, WCAG 2 A/AA) sur 10 pages (accueil, collection, fiche, panier, recherche à 1440 px ; accueil, collection, fiche à 390 px ; showroom ; contact) : 0 violation après correction.
- Mesure de chargement (cache chaud, cette machine) : plus grand affichage 0,6–0,9 s. Ce n’est pas une mesure terrain ; aucun score Lighthouse n’a été mesuré.
- Captures avant/après : `qa/compare-refonte/` (accueil, collection, fiche, panier, recherche ; ordinateur et mobile).

**Non testé** : changement de variante (aucun produit de la boutique n’a plus d’une variante), paiement (non simulé), tablette 768 px en détail, lecteur d’écran réel.

## Limites

- Le tri par défaut des collections (« Alphabétique ») est un réglage de chaque collection dans Shopify ; un thème ne peut pas l’imposer. Conseil : Produits > Collections > Trier : « Manuel » ou « Meilleures ventes ».
- Les fiches restent pauvres en informations (matières, entretien, livraison) : le thème les affiche dès qu’elles sont saisies (métachamps `misofa.matieres`, `misofa.entretien`, `misofa.livraison`, ou textes généraux dans Paramètres du thème > Page produit).
- Les photos d’intérieur font 1254 px : elles sont affichées en colonnes, pas en pleine largeur, pour ne pas être agrandies.

## Prévisualiser, valider, publier

1. Admin Shopify > Boutique en ligne > Thèmes > « MISOFA — refonte 360 (brouillon) » > **Aperçu**, ou https://yj06j9-ud.myshopify.com/?preview_theme_id=169060270318 (mot de passe de la boutique requis tant qu’elle est fermée).
2. Vérifier l’accueil, deux collections, deux fiches et le panier sur téléphone.
3. Pour publier : « Publier » sur ce thème. Retour arrière : publier « MISOFA — sauvegarde avant refonte (21/12) ».
4. Mises à jour depuis le projet : `SHOPIFY_ADMIN_TOKEN=… node tools/store/push-theme.js --theme=169060270318` (le script refuse le thème publié sans `--allow-main`).
