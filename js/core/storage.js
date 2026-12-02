/**
 * Couche de stockage centralisée avec préfixe `leyti:v1:`, gestion d'erreurs (quota / privé)
 * et migration automatique depuis les anciennes clés non versionnées.
 */
const PREFIX = 'leyti:v1:';
const LEGACY_MAP = {
  db: 'leyti-db',
  cart: 'leyti-cart',
  news: 'leyti-news',
  'admin-code': 'leyti-admin-code',
  'admin-ok': 'leyti-admin-ok'
};

const listeners = new Map();

/**
 * Migre une ancienne clé localStorage vers `leyti:v1:<name>` si nécessaire.
 * @param {string} name
 */
function migrateKey(name) {
  const legacy = LEGACY_MAP[name];
  if (!legacy) return;
  const target = PREFIX + name;
  try {
    if (localStorage.getItem(target) === null) {
      const oldVal = localStorage.getItem(legacy);
      if (oldVal !== null) {
        localStorage.setItem(target, oldVal);
      }
    }
  } catch {
    // Ignore si localStorage est indisponible (navigation privée / quota)
  }
}

/**
 * Lit une valeur JSON depuis localStorage (avec migration automatique).
 * @template T
 * @param {string} name
 * @param {T} [fallback=null]
 * @returns {T}
 */
export function getStore(name, fallback = null) {
  migrateKey(name);
  try {
    const raw = localStorage.getItem(PREFIX + name);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Écrit une valeur JSON dans localStorage et notifie les abonnés.
 * @param {string} name
 * @param {*} value
 * @returns {boolean}
 */
export function setStore(name, value) {
  try {
    localStorage.setItem(PREFIX + name, JSON.stringify(value));
    const subs = listeners.get(name);
    if (subs) subs.forEach((fn) => fn(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * Supprime une clé du stockage.
 * @param {string} name
 */
export function removeStore(name) {
  try {
    localStorage.removeItem(PREFIX + name);
    const legacy = LEGACY_MAP[name];
    if (legacy) localStorage.removeItem(legacy);
  } catch {
    // Ignore
  }
}

/**
 * S'abonne aux changements locaux d'une clé.
 * @param {string} name
 * @param {Function} fn
 * @returns {Function} Fonction de désabonnement
 */
export function subscribeStore(name, fn) {
  if (!listeners.has(name)) listeners.set(name, new Set());
  listeners.get(name).add(fn);
  return () => listeners.get(name)?.delete(fn);
}

