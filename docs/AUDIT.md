# Audit complet du projet LEYTI (Étape 1)

Date : 2026-12-02  
Branche : `refactor/structure` (tag de sauvegarde : `backup-avant-restructuration` sur `175c1f8`)

---

## 1. Chiffres de référence (« avant »)

| Métrique | Valeur mesurée |
|---|---|
| Nombre total de fichiers (hors `.git/`) | **184** |
| Poids total du dépôt (hors `.git/`) | **122,96 Mo** (`128 930 836` octets) |
| Lignes CSS (`css/leyti.css` + `css/admin.css`) | **812** (`449` + `363`) |
| Lignes JS applicatif (`leyti.js`, `admin.js`, `leyti-data.js`, `leyti-hero-video.js`, `leyti-catalog.js`) | **2 036** (`667` + `992` + `77` + `298` + `2`) |
| `package.json` / Playwright / Linters | **Absents** à l'état initial |

### Fichiers > 200 Ko
- Segments HLS 4K/1440p/1080p/720p/480p (`assets/video/v1/`, `assets/video/v2/`) : de **261,1 Ko** à **10 603,7 Ko** (max 10,6 Mo, bien en dessous de la limite GitHub de 100 Mo).
- Fallbacks MP4 1080p60 : `assets/video/v2/leyti-v2-1080p60.mp4` (**9 816,3 Ko**), `assets/video/v1/leyti-v1-1080p60.mp4` (**9 490,5 Ko**).
- `js/vendor/hls.min.js` : **404,6 Ko** (`414 359` octets).
- `assets/video/col-horizon26.mp4` : **249,0 Ko** (`255 002` octets).

---

## 2. Respect des 6 décisions préalables

1. **Jeux / Visite 3D supprimés** : ✅ 0 occurrence de `jeux`, `tour3d`, `leyti-3d`, `visite3d` dans HTML/CSS/JS/README.
2. **Lien Admin invisible sur le site public** : ✅ aucun lien vers `admin.html` dans `index.html`, `404.html`, `sitemap.xml`, `robots.txt` ni dans les pages légales.
3. **Admin à barre unique** : ✅ `admin.html` n'a qu'une seule `<header class="top">` et un footer minimal `.adm-ftr-min`.
4. **Pas de page ni section « film »** : ✅ `film.html`, `leyti-film.js`, `leyti-video.js` supprimés ; vidéos héro adaptatives HLS 4K/60 i/s dans `#sec-hero` uniquement. *(Note : 4 extraits vidéo muets `assets/video/col-*.mp4` sont utilisés dans `#colGrid` suite à la demande explicite de l'utilisateur d'animer les cadres muraux des collections).*
5. **Photos produits & sections** : ✅ tous les produits sont en `.webp` (`b01`–`b44` + versions `-400.webp`).
6. **Charte & polices** : ✅ crème `#F1E7D8`, bordeaux `#5A1A1F`, brun `#4A2C1D`, Dela Gothic One, Cormorant Garamond, Poppins.

---

## 3. Inventaire des fichiers

- **Racine HTML** : `index.html` (15,7 Ko), `admin.html` (4,7 Ko), `404.html` (1,4 Ko), `mentions-legales.html` (1,7 Ko), `cgv.html` (2,0 Ko), `confidentialite.html` (1,9 Ko), `livraison-retours.html` (1,7 Ko).
- **SEO & Config** : `robots.txt`, `sitemap.xml`, `site.webmanifest`, `.gitignore`, `README.md`, `favicon.ico`, `favicon.svg`, `apple-touch-icon.png`.
- **CSS** : `css/leyti.css` (32,6 Ko), `css/admin.css` (28,5 Ko).
- **JS** : `js/leyti.js` (43,2 Ko), `js/admin.js` (99,2 Ko), `js/leyti-catalog.js` (121,8 Ko), `js/leyti-data.js` (4,0 Ko), `js/leyti-hero-video.js` (10,4 Ko).
- **Vendor JS** : `js/vendor/gsap.min.js`, `ScrollTrigger.min.js`, `lenis.min.js`, `hls.min.js`.
- **Médias** : `assets/img/` (`b01`–`b44` + `-400.webp`, `col-*.webp`, `v1/v2-poster.webp`, `v1/v2-lqip.webp`, `logo-leyti.webp`, `og-image.jpg`) et `assets/video/` (`v1/`, `v2/`, `col-*.mp4`).
- **Scripts & Docs** : `scripts/encode-hls.sh`, `docs/licences-musique.md`.

---

## 4. Fichiers jamais référencés & restes d'anciens projets

- **Fichiers orphelins dans `assets/`** : **0** (vérifié par recherche sur tous les fichiers HTML/CSS/JS/JSON/XML).
- **Restes `aichi` / `jeux` / `tour3d` / `film.html`** : **0** occurrence.
- **Marqueurs oubliés (`console.log`, `debugger`, `TODO`, `FIXME`)** : **0** occurrence.

---

## 5. Doublons identifiés

1. **Utilitaires JS dupliqués** entre `js/leyti.js` et `js/admin.js` : `$`, `$$`, `esc`, `nb`, `fmt`, manipulation `localStorage`.
2. **Symboles SVG dupliqués** :
   - `<symbol id="ly-logo">` copié inline dans `index.html` et `admin.html`.
   - Tampon circulaire `LEYTI • DAKAR • STREET CHANGES EVERYTHING` dupliqué 2 fois dans `index.html` (`#stCol` et `#stFtr`).
   - Icônes SVG dupliquées entre `index.html` et `js/admin.js`.
3. **Polices Google Fonts externes** : chargées depuis `fonts.googleapis.com` dans `index.html` et `admin.html` (à auto-héberger en `.woff2` pour RGPD/offline si possible).

---

## 6. Erreurs, sécurité et dettes techniques à corriger

| Catégorie | Constat | Impact / Correction prévue |
|---|---|---|
| **CSP & inline `style=`** | `17` attributs `style=` dans `js/leyti.js`, `46` dans `js/admin.js`, imposant `'unsafe-inline'` dans `style-src` et `script-src` (`index.html`). | Remplacer par des classes CSS / variables CSS ; durcir la CSP. |
| **Fuites globales** | `window.LEYTI_CAT`, `window.LEYTI_MEDIA`, `window.LEYTI_DATA`. | Passer en modules ES (`type="module"`) sans polluer `window`. |
| **`localStorage` non centralisé** | Clés non versionnées (`leyti-db`, `leyti-admin-code`, `leyti-admin-ok`, `leyti-cart`) ; `dataStore.set` sans `try/catch` dans `js/admin.js`. | Créer `js/core/storage.js` avec `try/catch`, préfixe `leyti:v1:*` et migration automatique. |
| **Image `data:image` restante** | `1` occurrence dans `js/leyti-catalog.js`, `2` dans `css/admin.css`, `2` dans `js/admin.js`. | Extraire en fichiers `.webp`/`.svg` si > 2 Ko ou déplacer vers `assets/icons/`. |
| **Placeholders en dur** | `+221770000000` dans `index.html`, `+221 XX XXX XX XX` dans `js/admin.js`, URLs `https://papy911.github.io/leyti/` en dur. | Centraliser dans `js/data/brand.js` ; conserver les chemins relatifs partout. |
| **Sécurité auth admin** | Hash DJB2 côté client dans `localStorage` (`hash(s)` dans `js/admin.js`). | Ne constitue pas une vraie sécurité serveur : à documenter clairement dans `README.md`. |
| **Arborescence plate** | `admin.html`, pages légales et favicons à la racine ; `assets/img/` non trié ; `css/` et `js/` monolithiques. | Réorganiser avec `git mv` vers `admin/index.html`, `pages/`, `assets/img/{brand,hero,collections,products}/`, `assets/icons/`, `css/{base,components,pages}/`, `js/{core,data,features,admin}/`. |
| **Outillage qualité** | Aucun `package.json`, ESLint, Stylelint, HTML-Validate, Playwright, esbuild ni CI GitHub Actions. | Ajouter `package.json` (`devDependencies`), configs lint/format, `scripts/build.mjs`, `tests/e2e/`, `.github/workflows/`. |
