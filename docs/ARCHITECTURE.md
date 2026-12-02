# Architecture technique LEYTI

## 1. Routage SPA (`js/core/router.js`)
- `#accueil` / vide / `#sec-*` : affiche `#homeView` (et défile vers la section demandée).
- `#boutique`, `#<categorie>`, `#packs`, `#collection-<id>` : affiche la grille boutique + rail garde-robe 3D.
- `#collections` : affiche la galerie « Salon Privé · Séries Limitées ».
- `#produit-<id>`, `#pack-<id>` : fiche produit / pack (avec état « Produit introuvable » si ID inexistant).
- `#commande`, `#apropos`, `#contact` : pages dédiées.

## 2. Modules JS (`js/`)
- `js/main.js` : point d'entrée vitrine (module ES).
- `js/core/` : `storage.js`, `store.js`, `router.js`, `escape.js`, `format.js`.
- `js/data/` : `brand.js`, `media.js`, `collections.js`, `catalog.js`.
- `js/features/` : `hero-video.js`, `cart.js`, `shop.js`, `checkout.js`, `animations.js`.
- `js/admin/main.js` : point d'entrée administration (module ES).

## 3. Flux de données & clés `localStorage` (`leyti:v1:*`)
Toutes les lectures/écritures passent par `js/core/storage.js` avec `try/catch` et migration automatique :
- `leyti:v1:db` (migre depuis `leyti-db`) : catalogue personnalisé, commandes, livraisons, clients, réglages.
- `leyti:v1:cart` (migre depuis `leyti-cart`) : panier client.
- `leyti:v1:admin-code` / `leyti:v1:admin-ok` (migrent depuis `leyti-admin-code` / `leyti-admin-ok`) : session admin locale.
