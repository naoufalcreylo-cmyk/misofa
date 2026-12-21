# 11 — Deuxième refonte « Arcade » (21 décembre 2026)

Thème de travail : **MISOFA — refonte 2 « Arcade » (brouillon)**, id `169061810414`, non publié.
Thème en ligne au moment du travail : **MISOFA — refonte 360 (brouillon)**, id `169060270318`, publié par le marchand ; il n’a pas été modifié. Copie locale de ses 81 fichiers dans `backups/live-theme-v1-cadre-2026-12-21/` (non versionnée). Le thème d’origine reste disponible : « MISOFA — sauvegarde avant refonte (21/12) », id `169060237550`.
Branche git : `refonte-arcade`.

Aperçu : https://yj06j9-ud.myshopify.com/?preview_theme_id=169061810414 (mot de passe de la boutique requis tant qu’elle est fermée).

## Diagnostic observé sur la version en ligne

Pages examinées en 1440 px et 390 px : accueil, `/collections/salon`, `/collections/salle-a-manger`, `/products/banquette-melissa`, `/products/salon-karen`. Les sept points du brief se confirment :

1. Ouverture « texte à gauche, deux photos à droite, horaires dessous » : lisible, sans impact.
2. Photos du showroom prises au grand angle, de jour, avec du monde et des étiquettes : elles montrent les pièces mais ne racontent pas une marque.
3. Accueil de 10 000 px (13 000 px sur mobile) avec cinq grilles successives « titre, phrase, quatre pièces ».
4. Page Salon construite comme l’accueil : texte à gauche, photo à droite.
5. Fiche Melissa : carrousel à gauche, informations à droite, rien autour de la pièce.
6. Remises sur 217 produits sur 240 : déjà passées en texte discret à la première refonte, mais répétées partout.
7. Pas de signe distinctif : beige, blanc et un serif, comme beaucoup de boutiques.

Constat supplémentaire : la boutique possède, dans les visuels de l’ancien site MISOFA, des mises en scène chaudes et soignées (salon du soir, bois, marbre, lumière rasante). Elles étaient inutilisées. Ce sont les meilleures images disponibles.

## Direction « Arcade »

Un intérieur contemporain avec une chaleur méditerranéenne : arches, terre cuite, bois sombre, lumière du soir. Avec la rigueur d’un catalogue italien : grands titres, index numérotés, informations rangées.

Signatures reconnaissables :

- **l’arche** : les images d’espaces, la pièce à la une, le showroom et les vignettes de sous-catégories sont découpées en arche, et le surtitre est précédé d’une petite arche ;
- **les aplats** : terre cuite `#A4472A` (« Grande scène ») et espresso `#2A1E17` (showroom, scène produit, pied de page) sur un fond chaux `#F4EFE7`, avec une surface sable `#EAE0D0` ;
- **la typographie** : Instrument Serif en très grand, la fin de chaque titre en italique (« Habiter *avec caractère.* »), et Instrument Sans en capitales espacées pour la navigation et les boutons ;
- **le mot MISOFA** en grand, au trait, au bas du pied de page ;
- angles nets partout (rayon 0) ; les photos produit restent entières sur fond blanc.

## Changements par page

**En-tête.** Une seule ligne de 80 px : logo, rayons avec menus déroulants, liens Showroom et Contact, bouton Rechercher, compte et panier. Le grand champ de recherche est remplacé par un bouton qui ouvre la recherche prédictive en plein écran (le champ et les suggestions sont inchangés). Sur l’accueil, l’en-tête est transparent sur l’image, puis redevient opaque dès que l’on fait défiler la page ou qu’un menu s’ouvre (réglage « En-tête transparent… »). Entre 750 et 1199 px et sur mobile : menu latéral, logo, recherche et panier. Aucun chevauchement mesuré à 1024, 1200, 1280, 1366, 1440 et 1600 px.

**Accueil**, réduit à 6 900 px (8 200 px sur mobile), sept temps :

1. *Ouverture immersive* : image pleine page (table basse OPALE), titre « Habiter *avec caractère.* », un bouton vers la collection Salon, un lien vers le showroom, et un index des pièces en bas de l’image.
2. *Espaces en arches* : Salon, Salle à manger, Chambre, Rangements, en arches décalées comme une colonnade, avec le nombre réel de pièces ; défilement horizontal sur mobile.
3. *Sélection resserrée* : cinq pièces, la première en grand.
4. *Grande scène* : aplat terre cuite, « Choisir une pièce, *c’est d’abord la mesurer.* », trois repères avec lien (fiche coté, showroom, WhatsApp) et l’image de la table d’appoint MOON jusqu’au bord de l’écran.
5. *Pièce à la une* : table basse ENZO, dans son intérieur (en arche) et sur fond blanc ; prix, remise et dimensions sont lus sur le produit.
6. *Remises du moment* : un rail de 10 pièces de 10 familles, avec des remises réelles.
7. *Showroom et conseil* : bandeau espresso, photo du showroom en arche, adresse, horaires, WhatsApp et téléphone, qui viennent des réglages du thème.

Les horaires et l’adresse quittent l’ouverture. Ils restent dans le bandeau d’annonce, le showroom de l’accueil, le pied de page et la page Showroom.

**Collections.**

- Bandeau photo compact (200 à 440 px de haut), avec le titre en grand sur l’image, le nombre de pièces et le rayon parent.
- Sous-catégories en vignettes en arche (photo de la collection), défilantes sur mobile.
- Barre de tri et de filtres juste dessous : les premières pièces sont visibles dès le premier écran.
- Grille en 3 colonnes et cartes plus aérées.
- Page 1 : une image d’intérieur sur deux colonnes après la 6e pièce, avec la pièce montrée nommée et un lien.
- Filtres, tri, pagination et adresses inchangés.

**Cartes produit.** Plaque blanche sans bordure, nom en Instrument Serif, dimensions précédées d’une cote. Le prix barré est en gris et le pourcentage en petit texte terre cuite. La seconde image au survol reste conditionnée au réglage existant et à la présence d’une seconde vue.

**Fiche produit.**

- Galerie en mosaïque sur ordinateur : grande vue principale, puis toutes les vues deux par deux, chacune cliquable vers le zoom. Le panneau d’achat reste visible pendant le défilement.
- Mobile : galerie défilante avec compteur (inchangée).
- Panneau d’achat :
  - famille en lien vers sa collection ;
  - titre très grand ;
  - dimensions en cote ;
  - prix et remise entre deux filets ;
  - quantité et ajout au panier ;
  - WhatsApp et showroom en lignes discrètes ;
  - caractéristiques, plan coté (s’il existe) et volets.
- Nouvelle section **Imaginer la pièce** : une image d’intérieur choisie selon la famille du produit, avec la pièce montrée nommée et un lien vers elle, et un bouton vers la collection. Suivent « Pour compléter » et « Dans la même famille », inchangées.

**Pied de page.** Espresso, logo clair, mot MISOFA au trait.

**Corrigé au passage.** Dans l’espace client, la modification d’une adresse affichait des champs vides (défaut signalé par Theme Check, antérieur à la refonte).

## Images

**Aucune image n’a été générée** : aucun outil de génération ou de retouche d’images n’était disponible.

### Audit des visuels existants

| Série | Qualité | Usage retenu |
|---|---|---|
| Mises en scène de l’ancien site (site-163xx à 167xx, 1254 px) | lumière du soir, profondeur, bois et marbre : les plus premium | ouverture, espaces, grande scène, pièce à la une, en-têtes, scènes produit |
| Photos du showroom (site-152xx à 162xx, 1254 à 1600 px) | réelles mais grand angle, de jour, encombrées, parfois avec étiquettes de prix | showroom, « Vu au showroom » dans les grilles, salle à manger |
| Photos produit de la boutique (1000 px, fond blanc) | propres et fidèles, mais petites pour le zoom | cartes, galeries, pièce à la une |

**Contrôle de fidélité.** Chaque mise en scène a été comparée à la photo du produit dans la boutique. Ne sont nommées que celles qui correspondent :

- **retenues** : table basse OPALE (85 cm), table basse FYONA, table basse ENZO, table d’appoint MOON, chevets LUXIO et OSCAR hêtre, bibliothèque BO-DAD, meuble TV ABELIA ;
- **écartées**, car la forme ou le marbre diffèrent de la photo boutique : table basse BLOCK, table à manger OPALE, console ABELIA, chaise VIVO, table basse SCALA ;
- **écartées**, car produit absent de la boutique : MAREA, SMART.

Les légendes ne nomment que la pièce vendue. Les autres objets des scènes (fauteuils, miroirs, vases) ne sont pas présentés comme des produits.

**À confirmer par MISOFA :** ces mises en scène viennent de l’ancien site et ne sont pas des photos de prise de vue. Il faut confirmer qu’elles représentent fidèlement les pièces nommées (forme, couleur, matière).

| Emplacement | Image | Pièce nommée |
|---|---|---|
| Ouverture | site-16414_3 | table basse OPALE |
| Espaces | site-16595_1, site-15591_3, site-16395_1, site-15904_2 | FYONA ; ZENITH et CLARA ; LUXIO ; BO-DAD |
| Grande scène | site-16463_1 | table d’appoint MOON |
| Pièce à la une | site-16422_2 et photo boutique | table basse ENZO |
| Showroom | site-16047_4 | photo du showroom |
| En-têtes de collection | 16595_1, 15701_1, 15591_3, 15603_2, 15423_1, 16395_1, 16195_2, 16371_1, 15904_2, 15944_1, 15922_2, 16422_2, 16463_1 | une pièce nommée par image |
| Images dans la grille | 15652_2 (VIERA), 15686_1 (ORLANDO), 15603_2 (ZENITH), 16195_4 (CLOUD), 16414_3 (OPALE) | — |
| Imaginer la pièce | une image par groupe de familles (voir product.json) | — |

### Images à produire

Règle : une image générée ne sert que d’ambiance. Elle ne nomme jamais un produit sauf si sa fidélité est vérifiée. Pour une fiche produit, seule une vraie photo convient.

1. **Ouverture paysage, 2560 × 1440 et version téléphone 1080 × 1350.**
   - *Pourquoi* : l’image actuelle fait 1254 px. Elle est légèrement agrandie sur un écran de 1440 px et au-delà.
   - *Brief* : séance photo au showroom, le soir, éclairage rasant, une pièce MISOFA nommée au centre, 35 % d’espace calme à gauche pour le titre, aucune étiquette de prix.
   - *Prompt d’ambiance, sans produit identifiable* : « Contemporary Mediterranean living room at dusk, lime-plastered arched alcove, warm walnut panelling, terracotta and sand tones, soft raking light from a tall window, deep perspective, empty left third, editorial interior photography, 35 mm, no text, no logos, no people ».
2. **Quatre images d’espaces, 1200 × 1760 (portrait, pour les arches).** Salon, salle à manger, chambre, rangements, chacune autour d’une pièce MISOFA nommée. La salle à manger est la plus faible aujourd’hui (photo du showroom de jour).
3. **Grande scène, 1600 × 2000.** Détail de matière et de cote : un mètre ruban posé sur un plateau en marbre, ou l’angle d’un canapé en bouclé à la lumière du soir.
   - *Prompt* : « Close-up of a cream bouclé sofa armrest next to a walnut side table, late-afternoon Mediterranean light, terracotta wall in soft focus, shallow depth of field, no text ».
4. **Photos produit en 2000 px**, sur le même fond blanc : le zoom et la mosaïque gagneraient en netteté. Ce sont des photos réelles à fournir, pas des images à générer.
5. **Salle à manger et décoration** : aucune mise en scène fidèle n’existe aujourd’hui pour les tables à manger et les coussins.

## Réglages dans l’éditeur

- Nouvelles sections : *Ouverture immersive* (image, image téléphone, voile, titre en deux parties, boutons, légende, index des pièces), *Espaces en arches*, *Sélection resserrée*, *Grande scène* (terre cuite, espresso ou sable ; image à gauche ou à droite ; 3 repères), *Pièce à la une*, *Showroom et conseil*, *Imaginer la pièce* (une scène par groupe de familles).
- En-tête : *En-tête transparent sur la photo d’ouverture*.
- Collection : blocs *Visuel de collection*, avec l’image dans la grille (image, titre, pièce montrée, lien).
- Fiche produit : *Galerie sur ordinateur* (mosaïque ou carrousel).
- Couleurs et polices : Paramètres du thème.
- Les sections de la première refonte (*Ouverture cadrée*, *Index des pièces*, *Bandeau de marque*) restent disponibles.

## Tests effectués (thème brouillon, boutique réelle)

- **`tools/validate-theme.js`** : 0 erreur, 0 avertissement. Shopify a accepté les 90 fichiers.
- **Shopify Theme Check** (`@shopify/theme-check-node`, installé dans un dossier temporaire, hors du projet) : 16 remarques au premier passage, **0** après correction.
  - Dans le code de la refonte : variables inutilisées, préchargement des polices, préconnexion inutile.
  - Antérieures à la refonte : formulaire d’adresse client.
- **Parcours, 28 sur 28 réussis :**
  - collection : tri par prix croissant (ordre vérifié), filtre appliqué, lien d’effacement ;
  - fiches : plan coté (salon KAREN), scène « Imaginer la pièce » et galerie mosaïque de 6 vues (Melissa), zoom ;
  - panier : ajout au panier latéral, quantité +1, suppression, panier vide, bouton de commande ;
  - recherche : le bouton Rechercher ouvre la fenêtre, recherche prédictive (3 produits pour « table »), page de résultats, recherche sans résultat ;
  - en-tête : transparent sur l’ouverture, opaque après défilement, menu déroulant Salon ;
  - les 25 liens internes de l’accueil répondent sans erreur ;
  - mobile : menu, sous-menu Salon, Échap, aucun débordement horizontal ;
  - aucune erreur JavaScript.
- **Accessibilité** (axe-core, WCAG 2 A/AA) sur 13 pages, ordinateur et mobile : un défaut de contraste trouvé (numéros sur l’aplat terre cuite), corrigé ; 0 violation ensuite.
- **Débordement horizontal** à 390 px sur accueil, collections et fiches : aucun, après correction de la liste de tri et de la scène produit.
- **Chargement** (cache chaud, cette machine, pas une mesure terrain) : plus grand affichage entre 0,47 et 0,62 s, contre 0,48 à 0,77 s pour la version en ligne mesurée de la même façon. Aucun score Lighthouse mesuré.
- **Captures avant/après** : `qa/compare-arcade/` (accueil, Salon, Salle à manger, Melissa, Karen ; 1440 px et 390 px).

**Non testé** :

- changement de variante : aucun produit n’a plus d’une variante ;
- paiement ;
- tablette en détail ;
- lecteur d’écran réel ;
- Safari : l’en-tête transparent repose sur le sélecteur `:has()`, pris en charge par Safari depuis la version 15.4.

## Limites et actions restantes

- **Tri des collections.** Il reste « Alphabétique, de A à Z » : c’est un réglage de chaque collection dans Shopify (Produits > Collections > Trier). Conseillé : « Manuel » ou « Meilleures ventes ».
- **Fiches.** Elles restent pauvres : une ligne de description, ni matières, ni entretien, ni livraison. Les volets s’affichent dès que ces données existent (métachamps `misofa.matieres`, `misofa.entretien`, `misofa.livraison`, ou textes généraux dans Paramètres du thème > Page produit).
- **Images de 1254 px** en pleine largeur : légère perte de netteté au-delà de 1254 px d’écran. Voir les images à produire.
- **Collections vides.** Tapis, miroirs et luminaires sont vides, donc masqués partout.

## Valider puis publier

1. Ouvrir l’aperçu, ou Boutique en ligne > Thèmes > « MISOFA — refonte 2 « Arcade » (brouillon) » > Aperçu.
2. Vérifier sur téléphone : accueil, Salon, une fiche, le panier.
3. Confirmer la fidélité des mises en scène nommées (section Images).
4. Publier le thème. Retour arrière : publier de nouveau « MISOFA — refonte 360 (brouillon) » (la version actuelle), ou « MISOFA — sauvegarde avant refonte (21/12) ».
5. Mises à jour depuis le projet : `SHOPIFY_ADMIN_TOKEN=… node tools/store/push-theme.js --theme=169061810414`.
