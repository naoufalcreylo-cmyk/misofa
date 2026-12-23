# Étape 5 « À la cote » (23/12/2026)

Branche `refonte-cote`. Thème brouillon : voir la fin du document. Le thème publié n'est pas modifié.

## Direction

- **Noir et blanc pour la structure.** Encre #15130F (texte, bandeaux, pied de page), blanc (fond des photos produit et des cartes), chaux #F7F4EE (fond des pages).
- **Deux couleurs de complément, chacune avec un rôle.** Olive #3D4430 pour la bande showroom. Argile #A54A26, seul accent, pour les remises et les repères actifs.
- **Le motif de la cote.** La ligne de mesure des plans d'architecte sert de motif, parce que MISOFA donne les dimensions de chaque pièce. On la retrouve sous les noms de produits, dans l'emprise au sol de la fiche et dans la section « À la même échelle ».
- **Photos produit carrées à angles arrondis.** Rayon de 14 px sur ordinateur, 10 px sur téléphone. La photo est montrée entière.

## Typographie

| | Avant | Après |
|---|---|---|
| Titres, noms de produits | Bricolage Grotesque 500/600 (bibliothèque Shopify) | Archivo, largeur 116 % (titres) et 108 % (noms), graisse 560 |
| Texte, prix, boutons | Figtree 400/500/600 | Archivo, largeur 100 % ; prix en chiffres tabulaires |
| Cotes | Figtree | Archivo, largeur 88 % |

- **Source et licence.** Archivo vient d'Omnibus-Type, sous licence SIL Open Font License 1.1, téléchargée depuis Google Fonts.
- **Fichiers.** Un seul fichier variable par jeu de caractères : `assets/archivo-latin.woff2` (88 Ko, préchargé) et `assets/archivo-latin-ext.woff2` (84 Ko). Le second n'est téléchargé que si un caractère hors latin de base apparaît.
- **Police de remplacement.** Arial, ajustée (`size-adjust`) pour limiter le saut au chargement.
- **Retour arrière.** Réglages du thème > Typographie > décocher « Police Archivo ». Les polices de la bibliothèque Shopify reviennent.

## Images : audit et besoins

Toutes les scènes d'intérieur disponibles font 1254 × 1254 px, sauf CALYRA qui fait 1600 px. Étirées sur toute la largeur d'un écran de 1440 px, elles perdent en netteté. Le premier écran affiche donc la photo à côté du texte, à environ 830 px de large, où elle reste nette. Le mode plein écran reste disponible, mais il demande des images de 2400 px.

| Image | Usage | Verdict |
|---|---|---|
| site-16414_3 (table basse OPALE 85) | Ouverture, vue 1 | À garder : nette à la taille affichée. Fidélité vérifiée à l'étape Arcade. |
| site-16371_1 (chevet OSCAR hêtre) | Ouverture, vue 2 | À garder. |
| site-15944_1 (buffet CALYRA) | Ouverture, vue 3 | À garder (1600 px). |
| site-15603_2 (table ZENITH 220, chaises CLARA) | Tuile « Salle à manger » | Déplacée depuis l'ouverture. La scène « Autour de la table » montrait déjà la salle à manger. |
| site-15591_3 (ZENITH ronde, CLARA) | « Autour de la table » | À garder. Le diamètre de la table n'est pas connu. |
| site-16047_4 (showroom) | Bande showroom | Photo de magasin moyenne. Acceptable en demi-largeur, à remplacer par une vraie prise de vue. |
| site-15922_2 (meuble TV ABELIA) | Aucun | Écartée : plateau en marbre sur la photo, en bois sur la fiche. |

### Aucune image générée

Aucun outil de génération d'images n'est configuré dans cet environnement : pas de clé d'API Gemini, OpenAI ou autre. Rien n'a donc été généré.

Briefs pour les images à produire, par photographie ou par génération :

1. **Façade et entrée du showroom.** Format paysage 3:2 ou plus, 2400 × 1600 px minimum. Lumière de fin d'après-midi, enseigne lisible, trottoir dégagé. Pour la bande showroom et la page Showroom.
2. **Salon d'angle en situation**, avec un modèle réel du catalogue, par exemple KAREN ou ORLANDO. Formats 16:9 (2400 px) et 4:5 (1200 × 1500 px) pour le téléphone. Lumière latérale naturelle, sol visible pour juger l'échelle. Pour l'ouverture et la catégorie Salon.
3. **Chambre complète** avec le lit CLOUD et le chevet OSCAR. Formats 16:9 et 4:5.
4. **Gros plans de revêtement**, un par tissu phare. Carré de 2000 px, même distance, même lumière. Pour la partie « En détail » des fiches.
5. **Table dressée** ZENITH 220 avec chaises CLARA, vue à hauteur d'yeux. Format 3:2.

Une image générée par IA ne montrera jamais un meuble présenté comme un produit MISOFA. Si une image générée nomme une pièce, sa forme, ses couleurs et ses matières doivent être vérifiées contre la fiche avant publication. Sinon, elle reste une ambiance générale, sans légende produit.

Exemple d'invite pour une ambiance générale, sans produit identifié : « Intérieur contemporain à Casablanca, séjour lumineux, murs enduits à la chaux, sol en pierre claire, lumière naturelle latérale de fin d'après-midi, pas de meuble au premier plan, composition architecturale, photographie, 35 mm, format 16:9 ».
