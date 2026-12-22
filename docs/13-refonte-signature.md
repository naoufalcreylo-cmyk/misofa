# Étape 4 « Signature » : typographie et rédaction (décembre 2026)

- **Thème de travail :** brouillon 169080979694 « MISOFA — refonte 4 « Signature » (brouillon) ». C'est une copie du brouillon « Atelier » (169062858990), qui reste inchangé.
- **Thème en ligne :** « Arcade » (169061810414), non modifié.
- **Prévisualisation :** https://yj06j9-ud.myshopify.com/?preview_theme_id=169080979694
- **Branche git :** `refonte-signature`, créée depuis `refonte-atelier`. Elle n'est pas fusionnée dans `main`.

## Typographie

| | Avant | Après |
|---|---|---|
| Titres, collections, noms de produits | Instrument Serif 400, fin des titres en italique | **Bricolage Grotesque 500** (600 pour les accents) |
| Texte, prix, boutons, menu | Instrument Sans 400/500/600 | **Figtree 400/500/600** |
| Fichiers de police chargés | 6, dont un italique | 5, sans italique |

- **Source et licence :** les deux polices viennent de la bibliothèque de polices Shopify (`bricolage_grotesque_n5`, `figtree_n4`), servies par le CDN Shopify. Elles sont sous licence SIL Open Font License, utilisables sur un site commercial. Les accents français sont inclus. Les polices de remplacement définies par Shopify sont du sans-serif.
- **Directions comparées** sur de vrais noms du catalogue (échantillon `scratchpad/spec.png`) :
  - A : Bricolage Grotesque + Figtree (retenue) ;
  - B : Schibsted Grotesk + Figtree, plus neutre ;
  - C : Syne + Figtree, trop large pour « Canapé 3 places Emmy Design ».
- **Pourquoi A :** Bricolage Grotesque a de petits pièges à encre et un dessin légèrement irrégulier. Elle a donc du caractère sans les filets fragiles des serifs de luxe. Elle reste lisible en 500 sur mobile et sur des noms longs. Figtree, plus ouverte, porte le texte et les prix.
- **Majuscules et espacement :** les majuscules et l'espacement des lettres sont supprimés des boutons, du menu, des surtitres, des types de produit et des libellés.

## Rédaction (seuls les textes de la boutique sont touchés, aucune donnée produit)

| Avant | Après |
|---|---|
| « Habiter avec caractère. » | « Salons, tables et lits / à voir en vrai, à Casablanca » |
| « Entrer par la pièce. » + « …mis à jour avec le catalogue. » | « Par pièce » (texte supprimé) |
| « Cinq pièces, pour commencer. » | « Une pièce par famille » |
| « Choisir une pièce, c'est d'abord la mesurer. » (bande qui expliquait le site) | section désactivée (réactivable dans l'éditeur) |
| « Voir, toucher, puis choisir. » | « Venir au showroom » |
| « Imaginer la pièce. » + phrases poétiques par famille | « Vu dans un intérieur », sans phrase de remplissage |
| Bloc produit « Voir les pièces au showroom » + adresse et horaires complets | « Showroom MISOFA, Californie · Ouvert tous les jours » + lien « Adresse et horaires ». Ne dit plus que la pièce est exposée, ce qui n'est pas vérifié. |
| « Une dimension, une matière ou un délai à préciser ? Nous vous répondons. » | « Une question sur une dimension, une couleur ou un délai ? Écrivez-nous sur WhatsApp ou appelez le… » |

Tous les faits gardés sont vérifiés : l'adresse, les horaires (ouvert 7 jours sur 7), les cotes et les prix affichés sur les fiches.

## Fichiers

| Fichier | Rôle |
|---|---|
| `theme/assets/misofa-signature.css` (nouveau, chargé en dernier) | Nouvelle hiérarchie typographique |
| `theme/layout/theme.liquid`, `theme/layout/password.liquid` | Chargement des polices et de la nouvelle feuille de style |
| `config/settings_data.json`, `config/settings_schema.json` | Choix des polices et des textes généraux |
| `templates/index.json`, `templates/product.json`, `sections/footer-group.json` | Textes de l'accueil, des fiches et du pied de page |
| Sections `arches`, `curated`, `hero-arcade`, `product-scene`, `showroom-band`, `main-product`, `footer` | Libellés et valeurs par défaut |

## Tests (brouillon 169080979694)

| Test | Résultat |
|---|---|
| Validation du thème, Theme Check | 0 erreur, 0 offense |
| Parcours existants (`flows2`) | 28/28 |
| Contrôles « Atelier » (`flows3`) | 27/27 |
| axe, 13 pages | 0 violation |
| En-tête de 1024 à 1600 px | aucun chevauchement |
| Polices | les 5 fichiers chargés en 200 ; titres en Bricolage Grotesque 500, texte en Figtree |
| WhatsApp et showroom | liens wa.me, Google Maps et tel. présents ; `/pages/showroom` répond 200 |

- **LCP de l'image principale (4G simulée, 3 mesures) :** 0,96 à 1,11 s sur ordinateur, 0,88 à 1,04 s sur mobile. Atelier donnait 1,08 à 1,18 s et 0,84 à 0,92 s : écart dans le bruit de mesure.
- **Captures avant/après :** `qa/compare-signature/`. L'avant est le site en ligne « Arcade ».

**Non vérifié :** l'éditeur de thème, les variantes multiples (aucune en boutique) et le paiement réel.

## Publier

Thèmes > « MISOFA — refonte 4 « Signature » (brouillon) » > Publier.

Retour arrière : republier « Arcade » ou « Atelier ».

## Retouches du 22/12 (après publication de « Signature »)

Le propriétaire a publié « Signature » (169080979694). Ces retouches sont donc faites sur une copie non publiée :
**« MISOFA — Signature + diaporama (brouillon) », id 169087795438**.
Aperçu : https://yj06j9-ud.myshopify.com/?preview_theme_id=169087795438

- **Ouverture en 4 vues.**
  - La section `hero-arcade` accepte jusqu'à 3 blocs « Vue supplémentaire », soit 4 vues au total.
  - Chaque vue a sa propre image, son texte, ses liens et sa légende.
  - Fonctionnement :
    - fondu automatique, durée réglable de 4 à 12 s (7 s par défaut) ;
    - bouton pause et une barre par vue ;
    - glisser au doigt sur téléphone ;
    - pause au survol et au focus ;
    - pas de défilement automatique si le visiteur demande moins d'animations ;
    - sans JavaScript, seule la vue 1 s'affiche.
  - Un seul `h1`. Les vues masquées sont `inert`, donc hors du lecteur d'écran et du clavier.
- **Vues ajoutées.** Les photos ont été comparées aux fiches et ne sont pas celles de « Par pièce » :
  - ZENITH 220 avec chaises CLARA (site-15603_2) ;
  - chevet OSCAR hêtre (site-16371_1) ;
  - buffet CALYRA (site-15944_1).
- **Photo écartée.** Sur site-15922_2, le meuble TV ABELIA a un plateau en marbre, alors que la fiche montre un plateau en bois. Cette photo est aussi utilisée sur la page collection (meubles TV) et sur la fiche produit : à vérifier.
- **Pied de page.** Le grand « MISOFA » en contour est supprimé ; le logo reste.
- **Images.** Angles arrondis : variable `--r-img`, 14 px, ou 10 px sur téléphone. Le format 4:3 des cartes est conservé : en carré, les salons d'angle deviendraient trop petits. Le format reste réglable dans Réglages du thème → Cartes produit.
- **Tests sur 169087795438 :**
  - test du diaporama : 4 vues, défilement, pause, `inert`, 1 seul `h1`, pas de débordement, console vide ;
  - flows2 28/28 ;
  - flows3 27/27 ;
  - axe : 0 violation sur 13 pages ;
  - Theme Check : 0.
