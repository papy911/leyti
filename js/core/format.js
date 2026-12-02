/**
 * Formate un montant entier avec séparateur de milliers français.
 * @param {number} amount
 * @returns {string}
 */
export function formatNumber(amount) {
  return Math.round(amount || 0)
    .toLocaleString('fr-FR')
    .replace(/[\u202f\u00a0]/g, ' ');
}

/**
 * Formate un prix en FCFA.
 * @param {number} amount
 * @returns {string}
 */
export function formatCFA(amount) {
  return `${formatNumber(amount)} CFA`;
}

/**
 * Formate un grand nombre de façon compacte (k / M) pour les graphiques admin.
 * @param {number} amount
 * @returns {string}
 */
export function formatCompact(amount) {
  const n = Math.round(amount || 0);
  if (Math.abs(n) >= 1e6) return `${(Math.round(n / 1e5) / 10).toString().replace('.', ',')} M`;
  if (Math.abs(n) >= 1e4) return `${Math.round(n / 1e3)} k`;
  if (Math.abs(n) >= 1e3) return `${(Math.round(n / 100) / 10).toString().replace('.', ',')} k`;
  return String(n);
}

/**
 * Formate une date courte + heure en français.
 * @param {number} ts
 * @returns {string}
 */
export function formatDateTime(ts) {
  const d = new Date(ts);
  return `${d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })} · ${d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`;
}

/**
 * Formate une date complète en français.
 * @param {number} ts
 * @returns {string}
 */
export function formatDay(ts) {
  return new Date(ts).toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

/**
 * Formate une durée relative lisible en français.
 * @param {number} ts
 * @returns {string}
 */
export function formatAgo(ts) {
  const s = (Date.now() - ts) / 1000;
  if (s < 60) return "à l'instant";
  if (s < 3600) return `il y a ${Math.floor(s / 60)} min`;
  if (s < 86400) return `il y a ${Math.floor(s / 3600)} h`;
  const d = Math.floor(s / 86400);
  return d < 30 ? `il y a ${d} j` : formatDay(ts);
}
