import { BRAND } from './brand.js';
import { MEDIA } from './media.js';
import { CATALOG } from './catalog.js';

const BI = CATALOG.BI || {};

/** Données éditoriales de la page d'accueil (collections, manifeste, nouveautés, Cineraria, communauté). */
export const HOME_DATA = {
  brand: BRAND,
  collections: [
    {
      id: 'trajectoire',
      name: 'TRAJECTOIRE',
      style: 'classique',
      img: MEDIA.collections.trajectoire.img,
      video: MEDIA.collections.trajectoire.video,
      alt: `${BRAND.display} — collection Trajectoire`
    },
    {
      id: 'horizon-26',
      name: 'HORIZON 26',
      style: 'casual',
      img: MEDIA.collections['horizon-26'].img,
      video: MEDIA.collections['horizon-26'].video,
      alt: `${BRAND.display} — collection Horizon 26`
    },
    {
      id: 'cineraria',
      name: 'CINERARIA',
      style: 'ceremonie',
      img: MEDIA.collections.cineraria.img,
      video: MEDIA.collections.cineraria.video,
      alt: `${BRAND.display} — collection Cineraria`
    },
    {
      id: 'mbekk-mi',
      name: 'MBËKK MI',
      style: 'soiree',
      img: MEDIA.collections['mbekk-mi'].img,
      video: MEDIA.collections['mbekk-mi'].video,
      alt: `${BRAND.display} — collection Mbëkk Mi`
    }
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
      { prodId: 42, name: 'La Racine', desc: "Tenue terre, structurée, symbolise l'ancrage.", img: BI.b14 || '' },
      { prodId: 44, name: 'Le Vent', desc: 'Tenue fluide, légère et élégante.', img: BI.b16 || '' },
      { prodId: 49, name: 'La Résilience', desc: 'Tenue à texture rugueuse ou contrastée.', img: BI.b21 || '' },
      { prodId: 51, name: 'La Douceur', desc: 'Tons pastels, formes arrondies.', img: BI.b23 || '' },
      { prodId: 43, name: 'Le Rêve', desc: 'Look futuriste, aérien.', img: BI.b15 || '' },
      { prodId: 71, name: 'La Création', desc: 'Tenue avec des dessins/croquis visibles.', img: BI.b44 || '' }
    ]
  },
  community: [
    { img: BI.b22 || '', caption: `${BRAND.display} · Dakar` },
    { img: BI.b19 || '', caption: `${BRAND.display} · Lookbook` },
    { img: BI.b20 || '', caption: `${BRAND.display} · Street` },
    { img: BI.b04 || '', caption: `${BRAND.display} · Détails` },
    { img: BI.b01 || '', caption: `${BRAND.display} · Accessoires` }
  ]
};
