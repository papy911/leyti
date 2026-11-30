# LEYTI — Boutique Streetwear Dakar

Site e-commerce éditorial et espace d'administration complet pour la marque **LEYTI** (Dakar, Sénégal), conçu en mobile-first (390 px), tablette et desktop.

## Structure du projet

```text
.
├── index.html              # Vitrine, boutique, fiches produits/packs, commande, à propos & contact
├── admin.html              # Espace administrateur
├── css/
│   ├── leyti.css           # Styles responsive (mobile, tablette, PC) de la vitrine & boutique
│   └── admin.css           # Styles responsive de l'administration
├── js/
│   ├── leyti-data.js       # Données centralisées (marque, collections, looks, médias)
│   ├── leyti.js            # Routage SPA, animations GSAP/Lenis & logique panier/commande
│   ├── aichi-catalog.js    # Catalogue produits/packs et images intégrées
│   └── admin.js            # Gestion produits, packs, commandes, livraisons, clients & réglages
├── assets/
│   └── leyti-promo.mp4     # Vidéo promotionnelle d'accueil
├── .gitignore
└── README.md
```

## Fonctionnalités

- **Vitrine éditoriale animée** : héro vidéo avec contrôle du son (`🔇 SON / 🔊 SON`), transition par lames vers le masque `LEYTI` (GSAP ScrollTrigger + Lenis), collections *Trajectoire*, *World Cup 26*, *Cineraria*, *Mbëkk Mi*, *Visite en 3D* et carrousel communauté.
- **Boutique complète** : routage par hash (`#boutique`, `#ensembles`..`#accessoires`, `#packs`, `#produit-<id>`, `#pack-<id>`, `#commande`, `#apropos`, `#contact`), recherche, filtres, ajout rapide, panier et tunnel de commande.
- **Administration** : tableau de bord KPI, graphique mensuel/hebdomadaire, gestion produits/packs/stock, commandes, livraisons (zones & livreurs), clients et réglages synchronisés via `localStorage`. Au premier accès à `admin.html`, un code d'accès personnel est demandé et stocké localement sous forme d'empreinte SHA-256.

## Lancement local

```bash
python -m http.server 8000
```

Ouvrir ensuite `http://localhost:8000/index.html` (boutique) ou `http://localhost:8000/admin.html` (administration).

## Déploiement GitHub Pages

Projet 100 % statique (HTML/CSS/JS) prêt pour GitHub Pages : poussez sur GitHub puis activez **Settings → Pages → Deploy from a branch**.
