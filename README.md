# Site tatouage

Site portfolio : réalisations, flashs par catégories, mannequin 3D réaliste d'essayage (femme / homme), studio mousquetons (`#studio`) et formulaire de rendez-vous.

C'est un site statique : pas de build, pas de dépendance à installer. three.js (mannequin 3D) et les polices viennent d'un CDN.

## Le lancer (Raspberry Pi ou autre)

N'importe quel serveur web qui sert ce dossier suffit. Pour tester :

```sh
python3 -m http.server 8080
```

puis ouvrir `http://<ip-du-pi>:8080`. En production, nginx ou Caddy pointé sur ce dossier.

Il faut passer par un serveur web (pas en ouvrant `index.html` directement) : le studio charge `assets/carabiner/manifest.json`.

## Personnaliser

- Nom, e-mail, Instagram, adresse, horaires, acompte : objet `CONFIG` en haut du script dans `index.html`.
- Studio : `ENABLE_CLIENT_BOOKING` en haut de `studio.js` ouvre le bouton « Demander un devis » aux clients.
- Nouveaux éléments du studio : déposer le SVG dans `assets/carabiner/bases|chains|charms/<catégorie>/` et ajouter une ligne dans `assets/carabiner/manifest.json`. Classes SVG reconnues : `f` (couleur principale), `f2` (secondaire), `k` (noir), `w` (blanc), `l` (trait), `s` (ombre), `h` (reflet).

## À savoir hors de Claude

Quelques fonctions s'appuient sur l'hébergement Claude et sont désactivées ailleurs (le site reste utilisable) :

- « Gérer mes flashs » et l'import d'éléments dans le studio (base de données et stockage d'images) : sur le Pi, le site affiche les flashs intégrés (`assets/flashs/`). Il faudra un petit serveur (API + dossier d'uploads) pour les retrouver.
- Les exports PNG du studio s'ouvrent dans une fenêtre d'aperçu à enregistrer avec un clic droit au lieu d'un téléchargement direct.

## Flashs intégrés

Les flashs de `assets/flashs/` (WebP sur fond transparent) sont listés dans le tableau `BUILTIN` de `index.html` : nom, catégorie, largeur conseillée en cm, dispo, et `ratio` (hauteur / largeur de l'image). Pour en ajouter un sans base de données, dépose l'image dans ce dossier et ajoute une ligne au tableau.

## Mannequin 3D

`assets/mannequin/femme.json` et `homme.json` contiennent chacun un fichier GLB encodé en base64 (le site les décode puis les charge avec GLTFLoader).
Source : le corps de base MakeHuman exporté par [kblood/CharacterCreator](https://github.com/kblood/CharacterCreator) (`output/base_body.glb`), sous licence **CC0 1.0** (domaine public). Morphs femme / homme appliqués, squelette et textures retirés sauf la normal map de peau.

## Direction artistique

Béton, bleu électrique `#1f3dff`, stickers et graffiti : les textures et traits de bombe sont des SVG dans `assets/da/`.

## Pages

- `#apropos` : présentation et formation hygiène et salubrité. Remplis `CONFIG.photo`, `CONFIG.bio` et `CONFIG.formation` dans `index.html`.
- `#conseils` : soins après tatouage.
- `#faq` : questions fréquentes. Complète `CONFIG.retouche` et `CONFIG.annulation`.

## Essayage 3D

Le motif est « enroulé » sur le corps (carte exponentielle discrète calculée sur le maillage) : il garde sa taille en centimètres et suit les courbes sans étirement ni coupure aux coutures UV.
