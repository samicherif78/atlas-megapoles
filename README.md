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

Shanghai et Los Angeles : étalement de 1985 à 2015, migrations de la Chine rurale vers Shanghai, carte en relief, vues de rue du désert au lotissement, images satellite avant et après, un kilomètre carré en 3D, simulateur de distance, débat. Puis seize villes du monde, trois grandes cartes animées (Mumbai, delta des Perles, Le Caire) et une conclusion.

- `etendre.js` : pages et navigation ; `migrations.js`, `maquette.js`, `km.js`, `debat.js`, `monde2.js`, `chocs.js` : une étape chacun ; `sols.js` : couches et couleurs communes
- `data/etendre.json` : distances, km², migrations, seize villes
- `img/sol_*.png`, `img/choc_*.png` : rouge = année de construction (année moins 1980 ; 250 = eau) ; pour `choc`, vert = milieu et bleu = ombrage ; pour `sol`, vert = autoroutes ou zones industrielles et bleu = milieu
- `img/alt_*.png`, `img/calt_*.png` : altitude ; `img/villes.png` : seize villes ; `img/ciel/` : images satellite

Sources : World Settlement Footprint Evolution (DLR), ESA WorldCover 2021, Terrain Tiles (AWS), Landsat 5 et 8 (USGS et NASA), World Urbanization Prospects 2025 (Nations unies), recensements chinois, enquête ACS 2019-2023 (Census Bureau), Overture Maps et contributeurs d’OpenStreetMap, Natural Earth. Détail et limites dans la page « Pour le professeur ».

## Partie « Se fracturer »

São Paulo, Mexico et Mumbai : cartes en relief des quartiers riches et pauvres, maquettes de la frontière entre deux quartiers, vues de rue des deux côtés, une journée de deux personnages inventés, jeu de décision, bidonvilles dans le monde.

- `fracture.js` : pages, journée, jeu, monde ; `coupees.js` : trois cartes ; `frontiere.js` : trois maquettes ; `orbite.js` : caméra commune
- `img/frac_*.png` : rouge = catégorie du quartier, vert = milieu, bleu = ombrage ; `img/falt_*.png` : altitude
- `data/front_*.json` : bâtiments, rues, piscines, sol et limite, sur deux kilomètres de côté

Sources : IBGE (recensement 2022) par l'IPEA, GeoSampa, CONAPO et INEGI (2020), Slum Rehabilitation Authority par DataMeet (CC BY-SA 2.5 India), Google Open Buildings Temporal (CC BY 4.0), Overture Maps et contributeurs d'OpenStreetMap, ESA WorldCover 2021, Banque mondiale, Nations unies.

Photo d'accueil (`img/accueil.jpg`) : Pudong, Shanghai, King of Hearts, Wikimedia Commons, CC BY-SA 4.0, réduite et recadrée.

« Derrière le mur » : Residencial Alphaville 1 et 2 (OpenStreetMap, Overture Maps), recensement 2022 de l'IBGE. « Lire le paysage » : vues Google intégrées, 16 lieux (`paysage.js`).

## Partie « Se gentrifier »

Los Angeles : une enquête sur un récit, entre géographie et éducation aux médias.

- `vitrine.js` : photo d’Echo Park à retoucher en direct, lecture du paysage, hors-champ
- `prix.js` : prix, revenus et diplômes par quartier, en relief, de 2000 à 2026
- `gentri.js` : compliments à vérifier, loyers et salaires, commerces, récits, gagnants et perdants, rédaction
- `data/la.json` : Zillow Research (ZHVI), Census Bureau (recensement 2000, ACS, ZIP Code Business Patterns), contours du Los Angeles Times
- Photos : User2004 (CC BY-SA 3.0, modifiée) et Adoramassey (CC BY-SA 4.0), Wikimedia Commons ; versions retouchées sous CC BY-SA 4.0

Le compte, les commentaires, le compteur et les deux reportages « Même image, deux voix » sont inventés pour le cours et signalés comme tels.
