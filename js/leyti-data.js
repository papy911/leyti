/* Données centralisées de la marque LEYTI — modifiez uniquement ce fichier pour mettre à jour textes, médias et produits */
(function(){
  'use strict';
  var BI = (window.AICHI && window.AICHI.BI) || {};
  var BRAND = {
    upper: 'LEYTI',
    display: 'Leyti',
    city: 'Dakar',
    tagline: 'Streetwear africain premium · Dakar',
    description: 'LEYTI — Boutique streetwear à Dakar. Collections Trajectoire, World Cup 26, Cineraria et Mbëkk Mi.'
  };

  window.LEYTI_DATA = {
    brand: BRAND,
    heroPlans: [
      { id: 1, type: 'video', src: 'assets/leyti-promo.mp4', poster: BI.b22 || '', alt: BRAND.upper + ' — film collection Dakar' },
      { id: 2, type: 'image', src: BI.b19 || '', alt: BRAND.upper + ' — boutique et silhouettes' },
      { id: 3, type: 'image', src: BI.b13 || '', alt: BRAND.upper + ' — détails matière et coupe' },
      { id: 4, type: 'image', src: BI.b05 || '', alt: BRAND.upper + ' — casquette ' + BRAND.display },
      { id: 5, type: 'image', src: BI.b15 || '', alt: BRAND.upper + ' — intérieur boutique' }
    ],
    collections: [
      { id: 'trajectoire', name: 'TRAJECTOIRE', style: 'classique', img: BI.b20 || '', alt: BRAND.display + ' — collection Trajectoire' },
      { id: 'world-cup-26', name: 'WORLD CUP 26', style: 'casual', img: BI.b16 || '', alt: BRAND.display + ' — collection World Cup 26' },
      { id: 'cineraria', name: 'CINERARIA', style: 'ceremonie', img: BI.b14 || '', alt: BRAND.display + ' — collection Cineraria' },
      { id: 'mbekk-mi', name: 'MBËKK MI', style: 'soiree', img: BI.b15 || '', alt: BRAND.display + ' — collection Mbëkk Mi' }
    ],
    manifesto: ['YEEWU NAÑ', 'UBBI NAÑ', 'ÑËWLEEN'],
    tour3d: {
      cta: 'VISITE EN 3D',
      caption: 'Entre dans la boutique ' + BRAND.display + ' sans bouger de chez toi.',
      embedUrl: 'https://my.matterport.com/show/?m=SxQL3iGyoDo',
      photos: [
        { src: BI.b22 || '', alt: 'Boutique ' + BRAND.display + ' — espace principal', speed: 0.85 },
        { src: BI.b19 || '', alt: 'Boutique ' + BRAND.display + ' — portants', speed: 1.1 },
        { src: BI.b05 || '', alt: 'Boutique ' + BRAND.display + ' — casquettes', speed: 1.18 },
        { src: BI.b06 || '', alt: 'Boutique ' + BRAND.display + ' — accessoires', speed: 0.92 }
      ]
    },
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
