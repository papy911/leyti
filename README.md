# LEYTI — Boutique Streetwear Dakar

Vitrine éditoriale statique (`index.html` + routage SPA par hash) et interface d'administration isolée (`admin/index.html`).

## Arborescence
- `index.html`, `404.html`, `pages/` : vitrine publique et pages légales.
- `admin/index.html` : administration (aucun lien public, `noindex,nofollow`).
- `css/` : `main.css` + `base/`, `components/`, `pages/`, `admin.css`.
- `js/` : modules ES (`main.js`, `core/`, `data/`, `features/`, `admin/`, `vendor/`).
- `assets/` : `img/` (`brand/`, `hero/`, `collections/`, `products/`), `video/` (`v1/`, `v2/`, `col-*.mp4`), `icons/`.
- `scripts/` : `encode-hls.sh`, `build.mjs`, `check-links.mjs`.
- `tests/e2e/` : tests Playwright (`smoke.spec.js`).
- `docs/` : `AUDIT.md`, `ARCHITECTURE.md`, `CLEANUP.md`, `DEPLOIEMENT.md`.

## Scripts disponibles
- `npm run lint:js` / `lint:css` / `lint:html` : vérification qualité sans erreur.
- `npm run check:links` : vérification des liens internes et termes interdits.
- `npm run test:e2e` : tests smoke Playwright.
- `npm run build` : génère `dist/` minifié avec cache busting.
- `npm run serve` : lance un serveur local de développement.

## Accès administrateur & sécurité
- L'administration est accessible uniquement via l'URL directe `/admin/` (ou le raccourci `Ctrl+Shift+L` / 5 clics rapides sur le logo).
- **Avertissement de sécurité** : sur un site 100 % statique, le code d'accès stocké dans `localStorage` ne constitue pas une sécurité serveur réelle. Pour une mise en production avec données sensibles, remplacer `js/core/storage.js` par une API authentifiée côté serveur (JWT / session HTTP-only).
