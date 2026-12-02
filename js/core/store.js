import { CATALOG } from '../data/catalog.js';
import { BRAND } from '../data/brand.js';
import { escapeHtml } from './escape.js';
import { getStore, setStore } from './storage.js';

const BI = CATALOG.BI || {};
export const CATS = CATALOG.CATS || {};
export const STYLES = CATALOG.STY || {};

const DEFAULT_SETTINGS = {
  announce: '',
  announceOn: false,
  email: BRAND.email,
  phone: BRAND.phone,
  address: `${BRAND.city}, ${BRAND.country}`,
  whatsapp: '',
  instagram: BRAND.instagram,
  tiktok: BRAND.tiktok,
  pays: ['Wave', 'Orange Money', 'Free Money', 'Carte bancaire', 'À la livraison'],
  zones: [
    { id: 'z1', name: 'Dakar Plateau & centre', fee: 1500, delay: '24 h' },
    { id: 'z2', name: 'Dakar banlieue', fee: 2000, delay: '24–48 h' },
    { id: 'z3', name: 'Thiès / Mbour', fee: 3000, delay: '48 h' },
    { id: 'z4', name: 'Autres régions', fee: 5000, delay: '72 h' }
  ]
};

/**
 * Lit la base locale (produits, packs, commandes, réglages) si créée par l'admin.
 * @returns {object|null}
 */
export function getDB() {
  return getStore('db', null);
}

/**
 * Retourne les réglages actifs en fusionnant les valeurs par défaut et la DB locale.
 * @returns {object}
 */
export function getSettings() {
  const db = getDB();
  return Object.assign({}, DEFAULT_SETTINGS, db?.settings || {});
}

/**
 * Retourne la liste des produits actifs.
 * @returns {object[]}
 */
export function getProducts() {
  const db = getDB();
  return db && Array.isArray(db.products) ? db.products : CATALOG.DP || [];
}

/**
 * Retourne la liste des packs actifs.
 * @returns {object[]}
 */
export function getPacks() {
  const db = getDB();
  return db && Array.isArray(db.packs) ? db.packs : CATALOG.DPK || [];
}

/**
 * Trouve un produit par son identifiant numérique.
 * @param {number|string} id
 * @returns {object|null}
 */
export function productById(id) {
  return getProducts().find((p) => String(p.id) === String(id)) || null;
}

/**
 * Trouve un pack par son identifiant numérique.
 * @param {number|string} id
 * @returns {object|null}
 */
export function packById(id) {
  return getPacks().find((k) => String(k.id) === String(id)) || null;
}

/**
 * Calcule le prix remisé d'un pack.
 * @param {object} pack
 * @returns {number}
 */
export function packPrice(pack) {
  if (pack.price) return +pack.price;
  const sum = (pack.items || []).reduce((acc, id) => {
    const prod = productById(id);
    return acc + (prod ? prod.p : 0);
  }, 0);
  return Math.round((sum * (1 - (+pack.off || 0))) / 500) * 500;
}

/**
 * Résout une clé d'image catalogue (`b01`) ou un chemin direct en URL relative.
 * @param {string} src
 * @returns {string}
 */
export function resolveImg(src) {
  if (!src) return '';
  if (BI[src]) return BI[src];
  if (src.startsWith('assets/img/b')) {
    return src.replace('assets/img/', 'assets/img/products/');
  }
  return src;
}

/**
 * Génère les attributs `<img>` responsives avec `srcset` 400w/800w.
 * @param {string} src
 * @param {string} alt
 * @param {number} w
 * @param {number} h
 * @param {boolean} [eager=false]
 * @returns {string}
 */
export function imgAttrs(src, alt, w, h, eager = false) {
  const s = resolveImg(src);
  if (!s) return '';
  const m = s.match(/^(assets\/img\/products\/b\d+)\.webp$/);
  const ss = m ? ` srcset="${m[1]}-400.webp 400w, ${s} 800w" sizes="(min-width:960px) 25vw, 50vw"` : '';
  return `<img src="${escapeHtml(s)}"${ss} alt="${escapeHtml(alt)}" width="${w}" height="${h}" loading="${eager ? 'eager' : 'lazy'}" decoding="async"${eager ? ' fetchpriority="high"' : ''}>`;
}

/**
 * Lit le panier depuis le stockage v1.
 * @returns {object[]}
 */
export function getCart() {
  const list = getStore('cart', []);
  return Array.isArray(list) ? list : [];
}

/**
 * Enregistre le panier dans le stockage v1.
 * @param {object[]} items
 */
export function saveCart(items) {
  setStore('cart', Array.isArray(items) ? items : []);
}

/**
 * Valide l'intégrité du catalogue statique au démarrage (en développement uniquement).
 */
export function validateCatalog() {
  if (location.hostname !== '127.0.0.1' && location.hostname !== 'localhost') return;
  const seen = new Set();
  for (const p of CATALOG.DP || []) {
    if (seen.has(p.id)) console.warn('[LEYTI] ID produit dupliqué:', p.id);
    seen.add(p.id);
    if (typeof p.p !== 'number' || p.p <= 0) console.warn('[LEYTI] Prix invalide:', p.id, p.p);
  }
}
