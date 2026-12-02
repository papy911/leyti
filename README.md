# LEYTI — Boutique Streetwear Dakar

Site e-commerce éditorial et espace d'administration pour la marque **LEYTI** (Dakar, Sénégal), conçu en mobile-first (360–390 px), tablette et desktop.

## Structure du projet

```text
.
├── index.html                 # Vitrine éditoriale (Héro 2 vidéos HLS 4K/60 enchaînées), boutique, fiches & commande WhatsApp
├── admin.html                 # Espace administrateur (accès direct ou 5 clics logo / Ctrl+Shift+L, invisible aux visiteurs)
├── 404.html                   # Page d'erreur 404 personnalisée (GitHub Pages)
├── mentions-legales.html      # Mentions légales
├── cgv.html                   # Conditions Générales de Vente
├── confidentialite.html       # Politique de confidentialité (Loi n° 2008-12 Sénégal)
├── livraison-retours.html     # Tarifs, zones de livraison et retours
├── robots.txt                 # Directives d'indexation (n'expose pas admin.html)
├── sitemap.xml                # Plan du site public
├── site.webmanifest           # Manifeste PWA / icônes
├── favicon.svg / favicon.ico / apple-touch-icon.png
├── scripts/
│   └── encode-hls.sh          # Script ffmpeg d'encodage HLS (2160p60 -> 480p30) + MP4 1080p60 + posters WebP
├── docs/
│   └── licences-musique.md    # Suivi des licences musicales des vidéos du héro
├── css/
│   ├── leyti.css              # Styles responsive de la vitrine, boutique & pages légales
│   └── admin.css              # Styles responsive de l'espace administration
├── js/
│   ├── vendor/                # GSAP 3.12.5, ScrollTrigger, Lenis & hls.min.js hébergés en local
│   ├── leyti-catalog.js       # Catalogue produits/packs et références d'images WebP
│   ├── leyti-data.js          # Données centralisées & config vidéos du héro (LEYTI_MEDIA)
│   ├── leyti-hero-video.js    # Lecteur héro A/B (fondu 800 ms, HLS adaptatif 4K/60, contrôles)
│   ├── leyti.js               # Routage SPA, animations, accessibilité & commande WhatsApp
│   └── admin.js               # Gestion produits, packs, commandes, livraisons, clients & réglages
└── assets/
    ├── img/                   # Visuels produits WebP + posters héro (v1-poster.webp, v2-poster.webp, LQIP)
    └── video/
        ├── v1/                # HLS (master.m3u8 + 2160p60..480p30) & fallback MP4 1080p60 (Vidéo 1)
        └── v2/                # HLS (master.m3u8 + 2160p60..480p30) & fallback MP4 1080p60 (Vidéo 2)
```

## Vidéos du Héro (Adaptatif 4K / 60 i/s)

- Les **2 vidéos de marque** sont jouées uniquement dans le héro d'accueil (`#sec-hero`) en boucle A/B avec un **fondu enchaîné de 800 ms**, boutons **Son**, **Pause/Lecture** et **2 points** de sélection.
- `js/leyti-hero-video.js` utilise HLS natif sur Safari et charge paresseusement `js/vendor/hls.min.js` sur Chrome/Firefox/Edge/Android, avec plafonnement automatique selon l'écran (`1080p60` sur mobile/tablette, jusqu'à `2160p60` sur grand écran avec bonne connexion), détection des pertes d'images et respect de `prefers-reduced-motion` / économie de données.
- **Remplacer une vidéo** : réencoder le master via `./scripts/encode-hls.sh mon-master.mov v1` puis mettre à jour `window.LEYTI_MEDIA` dans `js/leyti-data.js`.
- **Limites d'hébergement GitHub** : GitHub limite chaque fichier à 100 Mo et recommande un dépôt < 1 Go. Pour des films longs en 4K60, hébergez `assets/video/` sur un CDN vidéo (Cloudflare R2, Bunny.net, Mux…) avec CORS activé et modifiez les URLs dans `LEYTI_MEDIA.hero`.

## Sécurité de l'espace administration (`admin.html`)

- Aucun lien vers `admin.html` n'apparaît sur le site public, dans `robots.txt` ou `sitemap.xml` (accès par URL directe, `Ctrl+Shift+L` ou 5 clics rapides sur le logo LEYTI).
- Code d'accès haché en **PBKDF2 (100 000 itérations, sel aléatoire)** sur 8+ caractères, verrouillage progressif après 5 échecs et auto-verrouillage après 15 min d'inactivité. ⚠️ Pour un site e-commerce multi-appareils en production, remplacez `dataStore.get/set` dans `js/admin.js` par un back-end authentifié (Supabase, Firebase…).

## Lancement local & Déploiement GitHub Pages

```bash
python -m http.server 8000
```

Ouvrir `http://localhost:8000/index.html`. Pour GitHub Pages : pousser sur `main` puis activer **Settings → Pages → Deploy from a branch (`main` / `/root`)**.
