# Journal de nettoyage et restructuration (`docs/CLEANUP.md`)

Branche : `refactor/structure` (tag de sauvegarde : `backup-avant-restructuration`)

## Fichiers déplacés (`git mv`)
- `admin.html` → `admin/index.html`
- `mentions-legales.html`, `cgv.html`, `confidentialite.html`, `livraison-retours.html` → `pages/`
- `favicon.ico`, `favicon.svg`, `apple-touch-icon.png` → `assets/icons/`
- `assets/img/logo-leyti.webp`, `og-image.jpg` → `assets/img/brand/`
- `assets/img/v1-poster.webp`, `v1-lqip.webp`, `v2-poster.webp`, `v2-lqip.webp` → `assets/img/hero/`
- `assets/img/col-*.webp` → `assets/img/collections/`
- `assets/img/b*.webp` → `assets/img/products/`

## Fichiers supprimés (remplacés par l'architecture modulaire)
- `css/leyti.css` → remplacé par `css/main.css` + `css/{base,components,pages}/*.css`
- `js/leyti.js`, `js/leyti-data.js`, `js/leyti-hero-video.js`, `js/leyti-catalog.js` → remplacés par `js/main.js` + `js/{core,data,features}/*.js`
- `js/admin.js` → remplacé par `js/admin/main.js`
- Sélecteur CSS mort `.tour-modal` supprimé de l'ancien `css/leyti.css`.
- Handlers inline `onload=` et `style=` supprimés des gabarits vitrine.
