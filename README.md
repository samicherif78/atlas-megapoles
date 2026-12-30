# Transformations des mégapoles

Atlas interactif de géographie pour la classe de 4e. Première partie, « S'élever » : New York et Londres.

Question : comment la mondialisation transforme-t-elle le paysage des mégapoles ?

## Ouvrir l'atlas

Le site est fait de fichiers simples, sans installation. Il doit être servi par un site web (GitHub Pages par exemple) : ouvrir `index.html` par un double-clic ne suffit pas.

## Contenu

- `index.html`, `style.css`, `app.js` : pages et textes
- `carte.js`, `soleil.js` : maquette 3D et course du soleil
- `carnet.js` : captures, frise de photos et diaporama (les photos restent dans le navigateur)
- `data/` : bâtiments, quartiers, tours en projet, vues de rue
- `lib/` : three.js (licence MIT)

## Sources

NYC Open Data, Overture Maps et contributeurs d'OpenStreetMap, Census Bureau, ONS, indices de privation anglais, listes de tours de Wikipédia en anglais, Google Street View et YouTube (contenus intégrés, non copiés). Le détail et les limites figurent dans la page « Pour le professeur ».

## Partie « S’étendre »

Shanghai et Los Angeles : étalement de 1985 à 2015, images satellite avant et après, un kilomètre carré en 3D, trajet d’un conteneur, gagnants et perdants. Code : `etendre.js`. Données : `data/etendre.json`, `img/etal_*.png`, `img/ciel/`.

Sources : World Settlement Footprint Evolution (DLR), Landsat 5 et 8 (USGS et NASA), World Urbanization Prospects 2025 (Nations unies), enquête ACS 2019-2023 (Census Bureau), Overture Maps et contributeurs d’OpenStreetMap, Natural Earth. Détail et limites dans la page « Pour le professeur ».
