# boutique-Tiroir

L'AppStore de tiroir officiel : les applis proposées dans la Boutique de [Tiroir](https://tiroir-yanis.netlify.app).

- `boutique.json` : la liste (textes, images, versions)
- `zips/` : une appli par fichier, version actuelle et version précédente
- `icones/`, `images/` : logos et captures, avec des données inventées
- `outils/preparer.cjs` : remplit le poids et le contrôle de chaque zip

## Ajouter une version

1. Mettre le zip dans `zips/`, sous un nouveau nom (`charge-v4.zip`). Ne jamais remplacer un zip sous le même nom.
2. Ajouter la version en tête de `versions` dans `boutique.json`.
3. Lancer `node outils/preparer.cjs chemin/vers/tiroir/index.html`, puis envoyer.

Pour annoncer une appli sans la proposer : `"bientot": true` dans sa fiche, et pas de `zip` dans ses versions. Le bouton affiche « Bientôt ».

Tiroir lit ce dépôt à l'ouverture. Il n'y a rien à republier de son côté.
