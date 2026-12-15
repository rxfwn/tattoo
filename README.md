# Site tatouage

Site portfolio : réalisations, flashs par catégories, mannequin 3D d'essayage, générateur de flashs, studio mousquetons (`#studio`) et formulaire de rendez-vous.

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

- « Gérer mes flashs » et l'import d'éléments dans le studio (base de données et stockage d'images) : sur le Pi, le site affiche les flashs d'exemple. Il faudra un petit serveur (API + dossier d'uploads) pour les retrouver.
- Les exports PNG du studio s'ouvrent dans une fenêtre d'aperçu à enregistrer avec un clic droit au lieu d'un téléchargement direct.
