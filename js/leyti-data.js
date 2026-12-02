/* Données centralisées de la marque LEYTI — médias vidéo du héro (LEYTI_MEDIA) et photos collections/produits */
(function(){
  'use strict';
  var BI = (window.LEYTI_CAT && window.LEYTI_CAT.BI) || {};
  var BRAND = {
    upper: 'LEYTI',
    display: 'Leyti',
    city: 'Dakar',
    tagline: 'Streetwear africain premium · Dakar',
    description: 'LEYTI — Boutique streetwear à Dakar. Collections Trajectoire, Horizon 26, Cineraria et Mbëkk Mi.'
  };

  window.LEYTI_MEDIA = {
    hero: {
      crossfadeMs: 800,
      videos: [
        {
          id: 'v1',
          title: 'LEYTI — Trajectoire',
          hls: 'assets/video/v1/master.m3u8',
          mp4: 'assets/video/v1/leyti-v1-1080p60.mp4',
          poster: 'assets/img/v1-poster.webp',
          lqip: 'assets/img/v1-lqip.webp'
        },
        {
          id: 'v2',
          title: "LEYTI — L'Heure Bordeaux",
          hls: 'assets/video/v2/master.m3u8',
          mp4: 'assets/video/v2/leyti-v2-1080p60.mp4',
          poster: 'assets/img/v2-poster.webp',
          lqip: 'assets/img/v2-lqip.webp'
        }
      ]
    }
  };

  window.LEYTI_DATA = {
    brand: BRAND,
    collections: [
      { id: 'trajectoire', name: 'TRAJECTOIRE', style: 'classique', img: 'assets/img/col-trajectoire.webp', video: 'assets/video/col-trajectoire.mp4', alt: BRAND.display + ' — collection Trajectoire' },
      { id: 'horizon-26', name: 'HORIZON 26', style: 'casual', img: 'assets/img/col-horizon26.webp', video: 'assets/video/col-horizon26.mp4', alt: BRAND.display + ' — collection Horizon 26' },
      { id: 'cineraria', name: 'CINERARIA', style: 'ceremonie', img: 'assets/img/col-cineraria.webp', video: 'assets/video/col-cineraria.mp4', alt: BRAND.display + ' — collection Cineraria' },
      { id: 'mbekk-mi', name: 'MBËKK MI', style: 'soiree', img: 'assets/img/col-mbekk-mi.webp', video: 'assets/video/col-mbekk-mi.mp4', alt: BRAND.display + ' — collection Mbëkk Mi' }
    ],
    manifesto: ['YEEWU NAÑ', 'UBBI NAÑ', 'ÑËWLEEN'],
    newArrivalsTop: [
      { prodId: 41, ref: 'DK-001-CS', name: 'Veste Carreaux Marron', price: 100000, img: BI.b13 || '', wide: false },
      { prodId: 43, ref: 'DK-001-EN', name: 'Tenue Blazer Blanc & Palazzo', price: 100000, img: BI.b15 || '', wide: false },
      { prodId: 50, ref: 'DK-002-EN', name: 'Costume Noir Croisé', price: 130000, img: BI.b22 || '', wide: true }
    ],
    newArrivalsBottom: [
      { prodId: 42, ref: 'DK-003-EN', name: 'Ensemble Veste Wax & Sarouel', price: 60000, img: BI.b14 || '', wide: false },
      { prodId: 45, ref: 'DK-001-PL', name: 'Ensemble Pull Zippé & Pantalon', price: 30000, img: BI.b17 || '', wide: false },
      { prodId: 46, ref: 'DK-001-HD', name: 'Ensemble Pull Graphique', price: 50000, img: BI.b18 || '', wide: true }
    ],
    cineraria: {
      titlePrefix: 'Zoom sur la collection —',
      titleItalic: 'CINERARIA',
      stairs: ['STREET', 'CHANGE', 'EVERYTHING'],
      looks: [
        { prodId: 42, name: 'La Racine', desc: 'Tenue terre, structurée, symbolise l\'ancrage.', img: BI.b14 || '' },
        { prodId: 44, name: 'Le Vent', desc: 'Tenue fluide, légère et élégante.', img: BI.b16 || '' },
        { prodId: 49, name: 'La Résilience', desc: 'Tenue à texture rugueuse ou contrastée.', img: BI.b21 || '' },
        { prodId: 51, name: 'La Douceur', desc: 'Tons pastels, formes arrondies.', img: BI.b23 || '' },
        { prodId: 43, name: 'Le Rêve', desc: 'Look futuriste, aérien.', img: BI.b15 || '' },
        { prodId: 71, name: 'La Création', desc: 'Tenue avec des dessins/croquis visibles.', img: BI.b44 || '' }
      ]
    },
    community: [
      { img: BI.b22 || '', caption: BRAND.display + ' · Dakar' },
      { img: BI.b19 || '', caption: BRAND.display + ' · Lookbook' },
      { img: BI.b20 || '', caption: BRAND.display + ' · Street' },
      { img: BI.b04 || '', caption: BRAND.display + ' · Détails' },
      { img: BI.b01 || '', caption: BRAND.display + ' · Accessoires' }
    ]
  };
})();
