# Refonte 3 « Atelier » (décembre 2026)

- **Thème brouillon :** 169062858990 « MISOFA — refonte 3 « Atelier » (brouillon) ». Il a été dupliqué depuis le thème en ligne « Arcade » (169061810414), qui n'a pas été modifié.
- **Prévisualisation :** https://yj06j9-ud.myshopify.com/?preview_theme_id=169062858990 (il faut le mot de passe de la boutique).
- **Branche git :** `refonte-atelier`, créée depuis `refonte-arcade`. Elle n'est pas fusionnée dans `main`.
- **Retour arrière :**
  - Copie locale du thème en ligne : `backups/live-theme-v2-arcade-2026-12-22/`.
  - Sur Shopify, le thème « Arcade » reste disponible et peut être republié à tout moment.

## Diagnostic (vérifié sur le thème en ligne)

| Point | Constat |
|---|---|
| Palette | Les blocs sombres s'enchaînent : scène terre cuite, pièce à la une et showroom en espresso, scène produit espresso, pied de page espresso. |
| Titres | Le même effet revient partout : serif dont la fin passe en italique, dans toutes les sections. |
| En-tête | Entre 1024 et 1199 px, seuls le bouton menu et le logo s'affichent : les rayons sont invisibles. |
| Galerie | La première image est en `eager` avec `fetchpriority high` et visible au premier relevé. Mesure en 4G simulée : LCP 0,8 s sur mobile, 1,6 s sur ordinateur. C'est le temps de téléchargement, pas une image cachée. |
| OPALE (ouverture) | Pied cannelé en bois foncé et plateau rond en marbre brun-gris, comme sur les 7 photos de la fiche `table-basse-opale-85cm`. L'image est une mise en scène de l'ancien site : son origine est à confirmer par MISOFA. |
| Accueil « Cadre » (archive) | Le point « ZENITH » de la photo du showroom pointait la ZENITH 220. Or la ZENITH 220 est ovale à deux pieds, alors que la photo montre une table ronde. |
| Mobile 360 px | Les fiches produit débordaient de 12 px : la rangée quantité + bouton demandait 340 px pour 328 disponibles. Le défaut est présent aussi sur la version en ligne. |

## Direction

- **Pièces de caractère, mesurées et vues en vrai.**
- **Palette :**
  - chaux `#FAF7F1` ;
  - lin `#EEE6D9` ;
  - vert sapin `#2C4335`, signature reprise des céramiques vertes des photos du showroom ;
  - terre cuite réservée aux actions ;
  - espresso réservé au pied de page.
- **Titres :** l'italique ne reste que dans l'ouverture. Ailleurs, les titres sont en romain, avec la seconde ligne atténuée.
- **Signature fonctionnelle :** l'emprise au sol, dessinée à l'échelle d'après la vraie option « Dimensions ». Les arches ne restent que dans « Les espaces ».

## Ce qui change

| Zone | Changement |
|---|---|
| En-tête | Rayons visibles dès 1024 px (liens secondaires à partir de 1200 px). Visuel réel optionnel par rayon dans le menu déroulant (blocs « Visuel du menu déroulant »). Aucun chevauchement mesuré de 1024 à 1600 px. |
| Accueil | Nouvelle section « Autour de la table » : vraie photo du showroom, un seul point (chaise CLARA) et la ZENITH ronde dans ses 5 diamètres réels, avec la note « diamètre photographié non indiqué ». Bandes chaux, lin, terre cuite et vert sapin pour rythmer la page. Pièce à la une sur lin, sans arche. Showroom sur vert sapin. |
| Collections | Bannière coupée en deux sur ordinateur, texte sur fond lin, sans voile sombre. Vignettes de sous-collections plus grandes (104 px), avec un état actif contrasté et souligné. |
| Fiche produit | Bloc « Emprise au sol » quand deux cotes existent. Les salons d'angle et en U sont dessinés en rectangle extérieur pointillé, avec une mention. Nouvelle section « En détail » : gros plan (médias dont le nom contient « zoom ») et un autre angle réel, chacun ouvrant le zoom. Scène produit sur fond clair. Préchargement demandé pour l'image principale (`preload: true`). |
| Mobile | Correction du débordement à 360 px (quantité, bouton de la scène produit). Lignes de tailles empilées. |

Règle de fidélité : un nom de produit ne s'affiche que s'il est en vente et identique sur la photo. Les mises en scène gardent la mention « En photo : … » uniquement lorsque la pièce correspond.

## Fidélité des visuels utilisés

| Visuel | Usage | Produit | Verdict |
|---|---|---|---|
| site-16414_3 | Ouverture | table-basse-opale-85cm | Conforme. Mise en scène à confirmer. |
| site-15591_3 | Autour de la table, menu Salle à manger | chaise-clara, ZENITH ronde | Photo du showroom. La taille de la ZENITH n'est pas indiquée. |
| site-15686_1 | Menu Salon | salon-orlando | Photo du showroom. |
| site-16195_2 | Menu Chambre | lit-cloud-160x200 | Conforme. |
| site-15904_2 | Menu Rangements | bibliotheque-bo-dad | Conforme. |
| site-16422_2 | Pièce à la une | table-basse-enzo-100cm | Conforme. |

Visuels écartés, car le produit ne correspond pas : BLOCK (16614_2), OPALE table à manger (17505), ABELIA console (15914_1), VIVO (15295_1), SCALA (16535_2). MAREA et SMART ne sont pas en boutique.

## Images manquantes : briefs (aucun outil de génération disponible, rien n'a été créé)

1. **Ouverture mobile, portrait 4:5** (1600×2000, JPG). Recadrage de la photo d'origine de la scène OPALE, ou nouvelle prise de vue au showroom. Table au tiers inférieur, zone calme en haut pour le titre. Emplacement : « Ouverture immersive » > Image mobile.
2. **Gros plans matière** pour les produits sans média « zoom », dont la Banquette Melissa (sa 6ᵉ vue est déjà un gros plan, mais son nom ne le signale pas). Format carré 2000 px, lumière rasante naturelle, fond neutre. Il suffit de renommer le fichier avec « zoom » ou de renseigner un texte alternatif contenant « détail ».
3. **Showroom, lumière du jour** (3:2, 2400 px) : façade et entrée, pour la page Showroom. Photo réelle obligatoire, aucune image générée.
4. **Scènes par famille** pour la section produit « Dans un intérieur » (chaises, lits, buffets). Uniquement des produits du catalogue, photographiés au showroom.

Prompt de travail, à utiliser uniquement pour une ambiance générale sans produit nommé : « Intérieur contemporain méditerranéen, murs chaux, lumière naturelle latérale, sol pierre claire, aucune marque visible, aucune pièce de mobilier identifiable au premier plan, cadrage 4:5, zone vide en haut pour un titre. »

## Tests exécutés sur le brouillon

| Test | Résultat |
|---|---|
| `node tools/validate-theme.js` | 0 erreur |
| Theme Check | 0 offense |
| Parcours existants (`flows2`) | 28/28 : tri, filtres, panier, quantité, recherche, menus, galerie, zoom, console |
| Contrôles « Atelier » (`flows3`) | 27/27 : en-tête à 1024, menu au clavier (Entrée et Échap), visuel du menu, tailles ZENITH, emprises Melissa et Karen, « En détail », pas de débordement à 360 sur 7 pages |
| axe | 0 violation sur 13 pages |
| Débordement à 768 et 1024 | Aucun sur 4 pages |

**Performance (laboratoire, 1 mesure, pas des données terrain) :**
- Sur cache chaud, LCP de 0,44 à 0,59 s.
- En 4G simulée, LCP de 0,82 s sur mobile et 0,98 s sur ordinateur pour Melissa.
- L'en-tête `Link` de préchargement n'a pas été observé en prévisualisation : son effet n'est pas vérifié.

**Non testé :**
- L'éditeur de thème (il faut une session admin ouverte).
- Les variantes multiples (les 240 produits n'ont qu'une variante).
- Le paiement réel.

## Décisions à prendre par MISOFA

- Le tri alphabétique est conservé par défaut. Les données de ventes nécessaires pour justifier un autre tri ne sont pas disponibles.
- Confirmer l'origine de la mise en scène OPALE (site-16414_3).
- Le nombre de pièces affiché, par exemple 110 pour Salon, compte les produits publiés et visibles. Il diffère du total dans l'admin (113).

## Publier

Thèmes > « MISOFA — refonte 3 « Atelier » (brouillon) » > Publier.

Pour revenir en arrière, republier « MISOFA — refonte 2 « Arcade » (brouillon) ».
