# Guide de déploiement LEYTI

## 1. Déploiement GitHub Pages (automatique ou manuel)
- Le site fonctionne **sans build** (racine du dépôt) ET **avec build** (`npm run build` → dossier `dist/` avec CSS/JS minifiés + hash de cache).
- Tous les chemins sont relatifs : le site fonctionne aussi bien à la racine (`https://mondomaine.sn/`) que dans un sous-dossier GitHub Pages (`https://papy911.github.io/leyti/`).
- Le workflow `.github/workflows/deploy.yml` exécute `npm run build` et publie `dist/` sur GitHub Pages à chaque push sur `main`.

## 2. Limites GitHub & vidéos
- Limite GitHub par fichier : **100 Mo** (le plus gros segment HLS 4K fait ~10,6 Mo).
- Poids conseillé par dépôt : **< 1 Go** (actuellement ~123 Mo).
- Pour héberger plus tard les vidéos sur un CDN dédié (Cloudflare R2, Bunny, etc.), il suffit de modifier les URLs dans `js/data/media.js`.
