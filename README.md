# Caméléon Sport — page produit adaptative + backend MongoDB

Une seule fiche produit qui se reconfigure selon le produit et sa catégorie. Les produits viennent d'une API Node
qui lit vos documents MongoDB (les JSON Decathlon `chaussettes.json` / `velo.json`).

```
navigateur ──/api/products──▶ server/ (Node, port 4000) ──▶ MongoDB (documents bruts)
   React (Vite, port 5173)            │
                                      └─ /api/describe ──▶ LLM (facultatif)
```

## Lancer

```bash
# 1. backend
cd server
npm install
cp .env.example .env        # renseigner MONGODB_URI / MONGODB_DB / MONGODB_COLLECTION
npm run dev                 # http://localhost:4000/api/health

# 2. front (autre terminal, à la racine)
npm install
npm run dev                 # http://localhost:5173/#sb   (#vb, #cq…)
```

Sans `MONGODB_URI`, l'API lit `server/data/*.json` : on peut tout essayer sans base.
Pour charger les deux JSON dans une base vide : `cd server && npm run seed`.

## Ce que lit le backend dans MongoDB

La collection contient un document par **supermodèle** (le JSON brut, tel quel), retrouvé par `supermodelId`
(texte ou nombre, les deux marchent). `server/src/catalog.js` liste ceux qui alimentent la boutique :

| supermodelId | page (contenus du front) | type (catégorie) | id produits |
|---|---|---|---|
| 300219 | chaussettes | Chaussettes | sb, sn |
| 342976 | velo | Vélos | vb |

Un produit = un modèle (une couleur) **vendable** : SKUs `state = ACTIVE` et `availableOnline = true`.
C'est ce qui écarte, dans `chaussettes.json`, les modèles 962376 (hors ligne) et 8488911 (CORRUPTED).
Les 3 accessoires de démo (bidon, casque, sacoche) ne sont pas dans Mongo : `server/data/accessories.json`.

## API

| Route | Réponse |
|---|---|
| `GET /api/health` | `{ ok, store: "mongodb" ou "files" }` |
| `GET /api/products?type=&q=` | liste légère : id, type, couleur, nom, prix, ancien prix, note, image, `sizes[]` |
| `GET /api/products/:id` | + images, composition, poids, garantie, avantages, entretien, livraison, CO2e… |
| `POST /api/describe` `{ productId, level }` | `{ title, summary, tips[] }` (503 sans `ANTHROPIC_API_KEY`) |

Le catalogue est gardé en mémoire `CATALOG_TTL` secondes (60 par défaut) ; si MongoDB tombe, la dernière version est servie.
`/api/describe` retrouve le produit dans la base (le client n'envoie que l'id) et limite à 20 appels par minute et par IP.

## Côté front

- `src/api.js` : appels HTTP. `src/state/ProductsContext.jsx` : charge `/api/products` une fois, tout le front le lit.
- Serveur injoignable : message « Catalogue indisponible » avec bouton Réessayer.
- Les pointures des chaussettes viennent de l'API (une taille en rupture est grisée).
- Les textes éditoriaux (FAQ, glossaire, points clés…) restent dans `src/data/content.js`.

## Design et visuels (refonte Decathlon)

- `src/decathlon.css` (chargé après `index.css`) : palette bleu Decathlon pour les chaussettes/accessoires, « nuit technique » orange pour le vélo, titres Barlow Condensed, boutons arrondis, mode sombre et contraste fort conservés.
- **Photos réelles** : les URLs `medias.images.product` des JSON Decathlon sont servies par l'API. `components/ui/Photo.jsx` demande la bonne taille au CDN (`?f=LARGEURx0`), puis l'original, puis l'illustration SVG si la photo ne charge pas. `components/product/Media.jsx` = galerie (flèches clavier, vignettes) + onglet « Vue 3D ».
- Accessoires de démo : ajouter un champ `"image": "https://…"` dans `server/data/accessories.json` pour leur donner une photo.
- **3D plus réaliste** : éclairage de studio fabriqué avec des `Lightformer` (aucun fichier HDR externe), vélo avec jantes, rayons croisés, disques, pneus à crampons, cintre courbe, transmission détaillée ; chaussette lisse avec texture de côtes et zones renforcées à bords fondus.

## Production

- Front : `npm run build`, avec `VITE_API_URL=https://votre-api` si l'API est sur un autre domaine.
- Back : `CORS_ORIGINS=https://votre-front`, et `TRUST_PROXY=1` derrière un proxy (pour la limite par IP).

## Tests

`cd server && npm test` (8 tests, mode fichiers, sans base).
