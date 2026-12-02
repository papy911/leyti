import { CATALOG } from '../data/catalog.js';
import { getStore, setStore } from '../core/storage.js';
import { escapeHtml, qs } from '../core/escape.js';
import {
  formatNumber,
  formatCFA,
  formatCompact,
  formatDateTime,
  formatDay,
  formatAgo
} from '../core/format.js';

const CAT = CATALOG;
const CATS = CAT.CATS;
const STY = CAT.STY;
const K = 'db';
const CK = 'admin-code';
const SK = 'admin-ok';
const dataStore = {
  get: (key) => getStore(key, null),
  set: (key, val) => {
    if (!setStore(key, val)) throw new Error('QuotaExceededError');
  }
};
const $ = qs;
const esc = escapeHtml;
const nb = formatNumber;
const fmt = formatCFA;
const fk = formatCompact;
const fdate = formatDateTime;
const fday = formatDay;
const ago = formatAgo;

function pkey(p) {
  const d = String(p || '').replace(/\D/g, '');
  return d ? d.slice(-9) : '';
}
function uid() {
  const c = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let s = '';
  for (let i = 0; i < 32; i++) s += c[Math.floor(Math.random() * 36)];
  return s;
}
function ini(n) {
  return (
    String(n || '?')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0] || '')
      .join('')
      .toUpperCase() || '?'
  );
}
function hue(s) {
  let h = 0;
  const str = String(s || '');
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) % 360;
  return h;
}
function avatar(name, sz) {
  const h = hue(name);
  return '<span class="av" style="background:hsl(' + h + ',60%,88%);color:hsl(' + h + ',45%,28%)' + (sz ? ';width:' + sz + 'px;height:' + sz + 'px;font-size:' + Math.round(sz / 3) + 'px' : '') + '">' + esc(ini(name)) + '</span>';
}
function hash(s) {
  let h = 5381;
  const str = s + '·leyti';
  for (let i = 0; i < str.length; i++) h = ((h << 5) + h + str.charCodeAt(i)) | 0;
  return String(h >>> 0);
}
function clone(o) {
  return JSON.parse(JSON.stringify(o));
}
function pct(a, b) {
  if (!b) return a ? 100 : 0;
  return ((a - b) / b) * 100;
}
function startOfMonth(d, o) {
  return new Date(d.getFullYear(), d.getMonth() + (o || 0), 1).getTime();
}

/* ---------- icônes ---------- */
var IC = {
  dash: '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="3.75"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="3.75"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/>',
  box: '<path d="M3 7.5L12 3l9 4.5v9L12 21l-9-4.5z"/><path d="M3 7.5l9 4.5 9-4.5M12 12v9"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.4"/>',
  truck: '<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8"/><circle cx="6" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0113 0"/><path d="M16 4.5a3.5 3.5 0 010 7M18 14a6 6 0 013.5 6"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-2.7 1.1V21a2 2 0 11-4 0v-.1a1.6 1.6 0 00-2.7-1.1l-.1.1a2 2 0 11-2.8-2.8l.1-.1A1.6 1.6 0 003 15.4H3a2 2 0 110-4h.1a1.6 1.6 0 001.1-2.7l-.1-.1a2 2 0 112.8-2.8l.1.1A1.6 1.6 0 009.6 4.6V4.5a2 2 0 114 0v.1a1.6 1.6 0 002.7 1.1l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 001.1 2.7h.1a2 2 0 110 4h-.1a1.6 1.6 0 00-1.4 1z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  money: '<circle cx="12" cy="12" r="9"/><path d="M15 9.2c-.5-1-1.6-1.6-3-1.6-1.8 0-3 .9-3 2.2 0 3 6 1.6 6 4.5 0 1.3-1.3 2.2-3 2.2-1.5 0-2.6-.6-3.1-1.7M12 6v1.6M12 16.5V18"/>',
  check: '<path d="M2 6h11v10H2zM13 9h4l4 4v3h-8"/><circle cx="6" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/><path d="M5 11l2 2 3.5-3.5"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  img: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  dl: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 1112 20a8 8 0 01-3.9-1z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 01-1.8-1.8l.8-1-1-2z"/>',
  cart: '<path d="M3 4h2l2.4 11h10.2L20 7H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
  alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  route: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H16a3 3 0 000-6H8a3 3 0 010-6h7.5"/>',
  star: '<path d="M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
  pin: '<path d="M12 21s7-6.2 7-12a7 7 0 10-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  mega: '<path d="M3 10v4h4l8 5V5L7 10z"/><path d="M18 9a4 4 0 010 6"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  more: '<circle cx="5" cy="12" r="1.3"/><circle cx="12" cy="12" r="1.3"/><circle cx="19" cy="12" r="1.3"/>'
};
function ic(n) { return '<svg class="i" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>' }
var ARR_UP = '<svg viewBox="0 0 24 24"><path d="M7 17L17 7M9 7h8v8"/></svg>', ARR_DN = '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 9v8H9"/></svg>';
var UPI = '<svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg>', DNI = '<svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg>';

/* ---------- référentiels ---------- */
var STAT = { nouvelle: ['Nouvelle', '#E07A1F', '#FFF1E2'], confirmee: ['Confirmée', '#5B4BDB', '#ECE9FF'], expediee: ['Expédiée', '#1F7AE0', '#E1EEFF'], livree: ['Livrée', '#2F8F3A', '#E1F4D8'], annulee: ['Annulée', '#6E7C71', '#EEF1EC'] };
var SHIP = { attente: ['À préparer', '#E07A1F', '#FFF1E2'], preparation: ['En préparation', '#B98A05', '#FFF4CF'], route: ['En livraison', '#1F7AE0', '#E1EEFF'], livree: ['Livrée', '#2F8F3A', '#E1F4D8'], echec: ['Échec', '#E5484D', '#FDEBEC'] };
var SHIP_ORD = ['attente', 'preparation', 'route', 'livree'];
var PAYS = ['Wave', 'Orange Money', 'Free Money', 'Carte bancaire', 'À la livraison', 'Virement', 'Espèces'];
var BADGES = ['Nouveau', 'Best-seller', 'Pièce unique', 'Promo', 'Dernières pièces'];
var CATSHAPE = { ensembles: 'suit', hauts: 'shirt', bas: 'pants', chaussures: 'shoe', montres: 'watch', accessoires: 'glasses' };
var PAL = [['Noir', '#1E1A18'], ['Marine', '#1F2A44'], ['Anthracite', '#3A3A40'], ['Camel', '#B98B5A'], ['Ivoire', '#F3EBDA'], ['Bordeaux', '#6B1F2A'], ['Sable', '#D9C3A0'], ['Ciel', '#BFD3E6'], ['Cognac', '#6B3E26'], ['Moutarde', '#C28A22'], ['Vert forêt', '#1E3A34'], ['Rouge', '#B3261E'], ['Blanc', '#FFFFFF']];
var MO = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
var PLACE = { hero: 'Carrousel d\'accueil', banner: 'Bannière d\'accueil', popup: 'Pop-up' };
var SDEF = {
  announce: '', announceOn: true, discount: 10, heroTitle: "L'élégance en toute occasion", heroText: "Costumes, ensembles, chaussures, montres et accessoires : tout pour t'habiller avec classe.", promoText: 'La remise est appliquée automatiquement dans votre panier, packs compris.', email: 'contact@leyti.sn', phone: '+221 XX XXX XX XX', address: 'Dakar, Sénégal', whatsapp: '', instagram: '', tiktok: '', logo: '', pays: ['Wave', 'Orange Money', 'Free Money', 'Carte bancaire', 'À la livraison'], seeded: false, lowStock: 3,
  zones: [{ id: 'z1', name: 'Dakar Plateau & centre', fee: 1500, delay: '24 h' }, { id: 'z2', name: 'Dakar banlieue', fee: 2000, delay: '24–48 h' }, { id: 'z3', name: 'Thiès / Mbour', fee: 3000, delay: '48 h' }, { id: 'z4', name: 'Autres régions', fee: 5000, delay: '72 h' }], drivers: []
};

/* ---------- base de données locale ---------- */
var DB = {};
function load() {
  var d = dataStore.get(K);
  DB = d && typeof d === 'object' ? d : {};
  DB.settings = Object.assign({}, clone(SDEF), DB.settings || {});
  ['products', 'packs', 'ads', 'orders', 'customers'].forEach(function (k) { if (!Array.isArray(DB[k])) DB[k] = [] });
  if (!DB.settings.seeded && !DB.products.length) { seedCatalog(true) }
}
function save() { try { dataStore.set(K, DB); return true } catch (err) { toast(err && err.name === 'QuotaExceededError' ? 'Stockage plein (QuotaExceededError) : supprime des photos.' : 'Stockage du navigateur plein : supprime des photos ou des données.'); return false } }
function seedCatalog(silent) {
  DB.products = CAT.DP.map(function (p, i) { return Object.assign(clone(p), { stock: 12, visible: true, ord: i }) });
  DB.packs = CAT.DPK.map(function (k, i) { return Object.assign(clone(k), { visible: true, ord: i }) });
  DB.settings.seeded = true; save(); if (!silent) toast('Catalogue de la boutique importé');
}
function imgSrc(id) { if (!id) return ''; const s = CAT.BI[id] || ''; if (s) return s.startsWith('assets/') ? '../' + s : s; try { return localStorage.getItem('leyti-img-' + id) || '' } catch { return '' } }
function thumb(id, cls) { var s = imgSrc(id); return '<span class="' + (cls || 'th') + '">' + (s ? '<img src="' + s + '" alt="" loading="lazy">' : '<span class="noimg">' + ic('img') + '</span>') + '</span>' }
function prod(id) { id = +id; for (var i = 0; i < DB.products.length; i++)if (+DB.products[i].id === id) return DB.products[i] }
function pack(id) { id = +id; for (var i = 0; i < DB.packs.length; i++)if (+DB.packs[i].id === id) return DB.packs[i] }
function order(no) { for (var i = 0; i < DB.orders.length; i++)if (DB.orders[i].no === no) return DB.orders[i] }
function nextId(a) { return Math.max.apply(null, [0].concat(a.map(function (x) { return +x.id || 0 }))) + 1 }
function sizesOf(p) { return p.c === 'chaussures' ? ['40', '41', '42', '43', '44', '45'] : (p.c === 'montres' || p.c === 'accessoires') ? ['Taille unique'] : ['S', 'M', 'L', 'XL', 'XXL'] }
function packList(k) { var s = 0; (k.items || []).forEach(function (i) { var p = prod(i); if (p) s += +p.p || 0 }); return s }
function packPrice(k) { return Math.round(packList(k) * (1 - (+k.off || 0)) / 500) * 500 }
function shipOf(o) {
  if (o.ship && o.ship.st) return o.ship;
  var st = o.status === 'livree' ? 'livree' : o.status === 'expediee' ? 'route' : 'attente';
  return { st: st, driver: '', zone: '', fee: 0, eta: '', track: '', hist: [] };
}
function zoneName(id) { var z = (DB.settings.zones || []).filter(function (x) { return x.id === id })[0]; return z ? z.name : '' }
function driverOf(id) { return (DB.settings.drivers || []).filter(function (x) { return x.id === id })[0] }
function live(o) { return o.status !== 'annulee' }
function newOrders() { return DB.orders.filter(function (o) { return o.status === 'nouvelle' }) }
function lowStock() { var L = +DB.settings.lowStock || 3; return DB.products.filter(function (p) { return p.visible !== false && typeof p.stock === 'number' && p.stock <= L }) }

/* stock : décompté à la confirmation, restitué à l'annulation */
function stockApply(o, sign) {
  (o.lines || []).forEach(function (l) {
    var ids = l.pack ? ((pack(l.pack) || {}).items || []) : (l.id ? [l.id] : []);
    ids.forEach(function (id) { var p = prod(id); if (p && typeof p.stock === 'number') p.stock = Math.max(0, p.stock - sign * (+l.q || 1)) });
  });
}
function syncStock(o) {
  if (o.status !== 'nouvelle' && o.status !== 'annulee' && !o.stockDone) { stockApply(o, 1); o.stockDone = true }
  else if (o.status === 'annulee' && o.stockDone) { stockApply(o, -1); o.stockDone = false }
}

/* clients : fusion des fiches et des commandes (clé = téléphone) */
function clients() {
  var m = {}, list = [];
  DB.customers.forEach(function (c) { var x = Object.assign({}, c, { orders: [], spent: 0 }); m[c.key] = x; list.push(x) });
  DB.orders.forEach(function (o) {
    var k = pkey(o.phone) || ('n-' + String(o.name || '').toLowerCase().trim());
    var c = m[k];
    if (!c) { c = { key: k, name: o.name, phone: o.phone, city: o.city, address: o.address, email: '', tags: [], note: '', orders: [], spent: 0, auto: true, at: o.at }; m[k] = c; list.push(c) }
    c.orders.push(o); if (live(o)) c.spent += +o.total || 0;
    if (!c.address && o.address) c.address = o.address; if (!c.city && o.city) c.city = o.city;
  });
  list.forEach(function (c) {
    c.orders.sort(function (a, b) { return b.at - a.at });
    c.last = c.orders.length ? c.orders[0].at : 0;
    c.first = c.orders.length ? c.orders[c.orders.length - 1].at : (c.at || 0);
    c.n = c.orders.filter(live).length;
    c.tags = c.tags || [];
  });
  return list;
}
function clientByKey(k) { return clients().filter(function (c) { return c.key === k })[0] }

/* ---------- état ---------- */
var ST = { tab: 'dashboard', of: 'all', oq: '', pt: 'p', pq: '', pcat: 'all', pf: 'all', cq: '', cf: 'all', lf: 'actifs', lq: '', cmode: 'm', cmetric: 'n', cact: -1, sd: null };
var F = null; // formulaire en cours dans le panneau
var TABS = [['dashboard', 'Tableau de bord', 'dash'], ['commandes', 'Commandes', 'cart'], ['produits', 'Produits', 'tag'], ['livraisons', 'Livraisons', 'truck'], ['clients', 'Clients', 'users'], ['reglages', 'Réglages', 'gear']];

function toast(m) { var t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove('on') }, 2400) }
function trend(v, inv) {
  if (!isFinite(v) || Math.abs(v) < 0.05) return '<span class="trend flat">0 %</span>';
  var up = v > 0, good = inv ? !up : up;
  return '<span class="trend ' + (good ? 'up' : 'down') + '">' + (up ? '+' : '−') + (Math.abs(v) < 10 ? Math.abs(v).toFixed(1).replace('.', ',') : Math.round(Math.abs(v))) + ' % ' + (up ? ARR_UP : ARR_DN) + '</span>';
}
function sPill(s, map) { var t = (map || STAT)[s] || (map || STAT)[Object.keys(map || STAT)[0]]; return '<span class="pill" style="color:' + t[1] + ';background:' + t[2] + '"><i></i>' + t[0] + '</span>' }

/* ================= CONNEXION ================= */
function hideTrans() { var p = $('#ptrans'); if (p) requestAnimationFrame(function () { p.classList.remove('on') }) }
function goExt(href) { var p = $('#ptrans'); if (!p) { location.href = href; return } p.classList.add('on'); setTimeout(function () { location.href = href }, 200) }
window.addEventListener('pageshow', hideTrans);
function toHex(buf) { return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2) }).join('') }
function fromHex(hex) { var a = new Uint8Array(hex.length / 2); for (var i = 0; i < a.length; i++)a[i] = parseInt(hex.substr(i * 2, 2), 16); return a }
function pbkdf2Hash(code, saltHex) {
  if (!(window.crypto && crypto.subtle && window.TextEncoder)) return Promise.resolve('fb:' + hash(code));
  var salt = saltHex ? fromHex(saltHex) : crypto.getRandomValues(new Uint8Array(16));
  var sHex = saltHex || toHex(salt);
  return crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']).then(function (key) {
    return crypto.subtle.deriveBits({ name: 'PBKDF2', salt: salt, iterations: 100000, hash: 'SHA-256' }, key, 256);
  }).then(function (bits) { return 'pbkdf2:' + sHex + ':' + toHex(bits) }, function () { return 'fb:' + hash(code) });
}
function verifyCode(code, stored) {
  if (!stored) return Promise.resolve(false);
  if (stored.indexOf('pbkdf2:') === 0) {
    var parts = stored.split(':');
    return pbkdf2Hash(code, parts[1]).then(function (h) { return h === stored });
  }
  if (stored.indexOf('sha256:') === 0 && window.crypto && crypto.subtle) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(code + '·leyti-salt')).then(function (buf) {
      return 'sha256:' + toHex(buf) === stored;
    });
  }
  return Promise.resolve(stored === hash(code) || stored === 'fb:' + hash(code));
}
var idleTimer = 0;
function resetIdle() {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(function () {
    sessionStorage.removeItem(SK);
    toast('Session verrouillée après 15 min d\'inactivité');
    setTimeout(function () { location.reload() }, 700);
  }, 15 * 60 * 1000);
}
function boot() {
  setTimeout(hideTrans, 2000);
  var yr = $('#admYear'); if (yr) yr.textContent = String(new Date().getFullYear());
  load(); hideTrans();
  var has = !!getStore(CK, "");
  if (has && sessionStorage.getItem(SK) === '1') { start(); return }
  var lg = $('#login'), tries = 0, lockPow = 0, lockUntil = 0; lg.hidden = false;
  if (!has) { $('#lg-sub').textContent = 'Première configuration : choisis un code d\'accès (8 caractères minimum, lettres et chiffres).'; $('#lg-code2').hidden = false; $('#lg-code2').required = true; $('#lg-btn').textContent = 'Créer mon code'; $('#lg-code').autocomplete = 'new-password' }
  setTimeout(function () { $('#lg-code').focus() }, 100);
  $('#lgf').addEventListener('submit', function (e) {
    e.preventDefault(); var err = $('#lg-err');
    if (Date.now() < lockUntil) { err.textContent = 'Trop de tentatives. Patiente ' + Math.ceil((lockUntil - Date.now()) / 1000) + ' s.'; return }
    var c = $('#lg-code').value.trim();
    if (c.length < 8) { err.textContent = 'Le code doit contenir au moins 8 caractères.'; return }
    var stored = getStore(CK, "");
    if (!stored) {
      if (c !== $('#lg-code2').value.trim()) { err.textContent = 'Les deux codes ne correspondent pas.'; return }
      pbkdf2Hash(c).then(function (h) { setStore(CK, h); sessionStorage.setItem(SK, '1'); lg.hidden = true; start() });
      return;
    }
    verifyCode(c, stored).then(function (ok) {
      if (!ok) {
        tries++;
        if (tries >= 5) { lockPow++; lockUntil = Date.now() + 30000 * Math.pow(2, lockPow - 1); tries = 0; err.textContent = 'Trop de tentatives. Compte bloqué temporairement.' }
        else err.textContent = 'Code incorrect (' + tries + '/5).';
        $('#lg-code').value = ''; return;
      }
      if (stored.indexOf('pbkdf2:') !== 0) pbkdf2Hash(c).then(function (h) { setStore(CK, h) });
      sessionStorage.setItem(SK, '1'); lg.hidden = true; start();
    });
  });
}
function start() {
  $('#app').hidden = false;
  resetIdle();
  ['click', 'keydown', 'pointerdown'].forEach(function (ev) { document.addEventListener(ev, resetIdle, { passive: true }) });
  var h = (location.hash || '').slice(1); ST.tab = TABS.some(function (t) { return t[0] === h }) ? h : 'dashboard';
  render();
  window.addEventListener('hashchange', function () { var h = (location.hash || '').slice(1); if (TABS.some(function (t) { return t[0] === h }) && h !== ST.tab) { ST.tab = h; closePops(); render(true); window.scrollTo({ top: 0, behavior: 'smooth' }) } });
  window.addEventListener('storage', function (e) { if (e.key === K) { var n = DB.orders.length; load(); if (DB.orders.length > n) toast('Nouvelle commande reçue'); if (!F) render(); else renderNav() } });
}

/* ================= RENDU ================= */
function renderNav() {
  var n = newOrders().length;
  $('#nav').innerHTML = TABS.map(function (t) {
    var b = t[0] === 'commandes' && n ? '<em>' + n + '</em>' : '';
    return '<button class="' + (ST.tab === t[0] ? 'on' : '') + '" data-go="' + t[0] + '" aria-label="' + t[1] + '">' + ic(t[2]) + '<span>' + t[1] + '</span>' + b + '</button>';
  }).join('') + '<div class="nav-f"><b>Ta boutique en ligne</b><p>Les changements apparaissent sur le site dès l\'enregistrement.</p><a class="btn-p lime sm" href="index.html">Voir la boutique ↗</a></div>';
  $('#bell-dot').hidden = !(n || lowStock().length);
}
function render(anim) {
  if (ST.tab !== 'reglages') ST.sd = null;
  renderNav();
  var m = $('#main'), cur = m.querySelector('.view');
  var v = { dashboard: vDash, commandes: vOrders, produits: vProducts, livraisons: vDeliv, clients: vClients, reglages: vSettings }[ST.tab] || vDash;
  document.title = (TABS.filter(function (t) { return t[0] === ST.tab })[0] || TABS[0])[1] + ' · LEYTI Admin';
  if (anim && cur) {
    cur.classList.add('out');
    setTimeout(function () { m.innerHTML = '<div class="view">' + v() + '</div>' }, 130);
  } else {
    m.innerHTML = '<div class="view">' + v() + '</div>';
  }
}
function go(t) { if (location.hash.slice(1) !== t) location.hash = t; else { ST.tab = t; render(true) } }

/* ---------- tableau de bord ---------- */
function kpi(title, val, delta, deltaTxt, trendV, icon, cls) {
  return '<div class="kpi"><div class="kt">' + title + ' <i title="Comparé au mois dernier">i</i></div><span class="kic ' + cls + '"><span>' + ic(icon) + '</span></span><b>' + val + '</b><small><strong>' + delta + '</strong> ' + deltaTxt + '</small>' + trend(trendV) + '</div>';
}
function monthStats(off) {
  var now = new Date(), a = startOfMonth(now, off), b = startOfMonth(now, off + 1);
  var os = DB.orders.filter(function (o) { return o.at >= a && o.at < b });
  var lv = os.filter(live);
  return { n: lv.length, rev: lv.reduce(function (s, o) { return s + (+o.total || 0) }, 0), del: os.filter(function (o) { return o.status === 'livree' }).length };
}
function sgn(n, f) { return (n >= 0 ? '+' : '−') + (f ? f(Math.abs(n)) : nb(Math.abs(n))) }
function vDash() {
  var m0 = monthStats(0), m1 = monthStats(-1);
  var cl = clients(), a0 = startOfMonth(new Date(), 0), a1 = startOfMonth(new Date(), -1);
  var new0 = cl.filter(function (c) { return c.first >= a0 }).length, new1 = cl.filter(function (c) { return c.first >= a1 && c.first < a0 }).length;
  var h = '<div class="ph"><div><h1>Tableau de bord</h1><p>' + new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) + '</p></div><div class="acts"><button class="btn-p" data-a="newProd">' + ic('plus') + 'Ajouter un produit</button></div></div>';
  h += '<div class="kpis">'
    + kpi('Commandes', nb(m0.n), sgn(m0.n - m1.n), 'vs mois dernier', pct(m0.n, m1.n), 'box', 'c-y')
    + kpi('Chiffre d\'affaires', fmt(m0.rev), sgn(m0.rev - m1.rev, fk), 'vs mois dernier', pct(m0.rev, m1.rev), 'money', 'c-p')
    + kpi('Clients', nb(cl.length), sgn(new0 - new1), 'nouveaux vs mois dernier', pct(new0, new1), 'users', 'c-o')
    + kpi('Livrées', nb(m0.del), sgn(m0.del - m1.del), 'vs mois dernier', pct(m0.del, m1.del), 'check', 'c-g')
    + '</div>';
  h += '<div class="g2">' + chartCard() + delivCard() + '</div>';
  h += '<div class="g2">' + recentCard() + topCard() + '</div>';
  return h;
}
function chartData() {
  var L = [], U = [], D = [], now = new Date(), i;
  var val = function (o) { return ST.cmetric === 'r' ? (+o.total || 0) : 1 };
  if (ST.cmode === 'm') {
    for (i = 5; i >= 0; i--) { var a = startOfMonth(now, -i), b = startOfMonth(now, -i + 1), d = new Date(a); L.push(MO[d.getMonth()]); bucket(a, b) }
  } else {
    var t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
    for (i = 7; i >= 0; i--) { var b2 = t - i * 7 * 864e5, a2 = b2 - 7 * 864e5, d2 = new Date(a2); L.push(d2.getDate() + '/' + (d2.getMonth() + 1)); bucket(a2, b2) }
  }
  function bucket(a, b) { var u = 0, dd = 0; DB.orders.forEach(function (o) { if (o.at >= a && o.at < b && live(o)) { u += val(o); if (o.status === 'livree') dd += val(o) } }); U.push(u); D.push(dd) }
  return { L: L, U: U, D: D };
}
function niceMax(v) { if (v <= 0) return 4; var p = Math.pow(10, Math.floor(Math.log10(v))), f = v / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 4 ? 4 : f <= 5 ? 5 : 10) * p }
function chartSvg(c) {
  var W = 640, H = 250, pl = 48, pr = 14, pt = 14, pb = 34, n = c.L.length;
  var max = niceMax(Math.max.apply(null, c.U.concat([1])) * 1.08);
  var x = function (i) { return pl + i * (W - pl - pr) / (n - 1) }, y = function (v) { return pt + (H - pt - pb) * (1 - v / max) };
  var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Évolution des commandes et des livraisons"><defs><pattern id="stp" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="9" height="9" fill="#FBF0D9"/><rect width="4" height="9" fill="#E3A93B"/></pattern></defs>';
  for (var t = 0; t <= 4; t++) { var v = max * t / 4, yy = y(v); s += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + yy + '" y2="' + yy + '" stroke="#E5DAC8" stroke-dasharray="' + (t ? '3 5' : '0') + '"/><text x="' + (pl - 10) + '" y="' + (yy + 4) + '" text-anchor="end" font-size="12" font-weight="600" fill="#7A6A5A">' + (ST.cmetric === 'r' ? fk(v) : nb(v)) + '</text>' }
  var up = c.U.map(function (v, i) { return x(i) + ',' + y(v) }), lo = c.D.map(function (v, i) { return x(i) + ',' + y(v) });
  s += '<polygon points="' + up.join(' ') + ' ' + lo.slice().reverse().join(' ') + '" fill="url(#stp)" opacity=".92"/>';
  s += '<polyline points="' + up.join(' ') + '" fill="none" stroke="#8B4513" stroke-width="2.5" stroke-linejoin="round"/><polyline points="' + lo.join(' ') + '" fill="none" stroke="#C28A22" stroke-width="2.5" stroke-linejoin="round"/>';
  var act = ST.cact >= 0 && ST.cact < n ? ST.cact : n - 1;
  c.L.forEach(function (l, i) {
    s += '<text x="' + x(i) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="12.5" font-weight="' + (i === act ? 800 : 600) + '" fill="' + (i === act ? '#4A2C1D' : '#7A6A5A') + '">' + l + '</text>';
    if (i !== act) s += '<circle cx="' + x(i) + '" cy="' + y(c.U[i]) + '" r="4.5" fill="#E3A93B"/><circle cx="' + x(i) + '" cy="' + y(c.D[i]) + '" r="4.5" fill="#E3A93B"/>';
  });
  var ax = x(act), ay1 = y(c.U[act]), ay2 = y(c.D[act]), rate = c.U[act] ? Math.round(c.D[act] / c.U[act] * 100) : 0, my = (ay1 + ay2) / 2;
  if (ay2 - ay1 < 30) my = ay1 - 22;
  s += '<line x1="' + ax + '" x2="' + ax + '" y1="' + ay1 + '" y2="' + ay2 + '" stroke="#4A2C1D" stroke-width="3" stroke-linecap="round"/><circle cx="' + ax + '" cy="' + ay1 + '" r="5.5" fill="#4A2C1D" stroke="#fff" stroke-width="2"/><circle cx="' + ax + '" cy="' + ay2 + '" r="5.5" fill="#4A2C1D" stroke="#fff" stroke-width="2"/>';
  var bx = Math.min(Math.max(ax - 26, pl), W - pr - 52);
  s += '<rect x="' + bx + '" y="' + (my - 13) + '" width="52" height="26" rx="13" fill="#4A2C1D"/><text x="' + (bx + 26) + '" y="' + (my + 4.5) + '" text-anchor="middle" font-size="12.5" font-weight="800" fill="#FBF5E9">' + rate + '%</text>';
  for (var k = 0; k < n; k++) { var w = (W - pl - pr) / (n - 1); s += '<rect class="hit" data-a="cpt" data-i="' + k + '" x="' + (x(k) - w / 2) + '" y="0" width="' + w + '" height="' + H + '"><title>' + c.L[k] + ' : ' + (ST.cmetric === 'r' ? fmt(c.U[k]) : c.U[k] + ' commandes') + ', ' + (ST.cmetric === 'r' ? fmt(c.D[k]) : c.D[k] + ' livrées') + '</title></rect>' }
  return s + '</svg>';
}
function chartCard() {
  var c = chartData(), n = c.L.length, act = ST.cact >= 0 && ST.cact < n ? ST.cact : n - 1, pv = Math.max(0, act - 1);
  var rate = c.U[act] ? c.D[act] / c.U[act] * 100 : 0, prate = c.U[pv] ? c.D[pv] / c.U[pv] * 100 : 0, dr = rate - prate, dd = pct(c.D[act], c.D[pv]);
  var bub = function (v, txt) { var up = v >= 0; return '<span class="bub ' + (up ? 'up' : 'down') + '"><i>' + (up ? UPI : DNI) + '</i>' + txt + '</span>' };
  var empty = !DB.orders.length;
  return '<div class="card"><div class="card-h"><h3>Analyse des ventes</h3><div class="seg">'
    + '<button class="chip' + (ST.cmode === 'm' ? ' on' : '') + '" data-a="cmode" data-v="m">Mensuel</button><button class="chip' + (ST.cmode === 'w' ? ' on' : '') + '" data-a="cmode" data-v="w">Hebdo</button>'
    + '<select class="chip" id="cmetric" aria-label="Indicateur"><option value="n"' + (ST.cmetric === 'n' ? ' selected' : '') + '>Commandes</option><option value="r"' + (ST.cmetric === 'r' ? ' selected' : '') + '>Revenus</option></select>'
    + '<button class="btn-o round" data-a="csv" title="Exporter les commandes (CSV)" aria-label="Exporter les commandes">' + ic('more') + '</button></div></div>'
    + '<div class="stats"><span>Taux de livraison <b>' + Math.round(rate) + '%</b>' + bub(dr, Math.abs(Math.round(dr)) + ' pts') + '</span><span>Livrées <b>' + (ST.cmetric === 'r' ? fk(c.D[act]) : nb(c.D[act])) + '</b>' + bub(dd, Math.abs(Math.round(dd)) + '%') + '</span><span class="mut" style="font-weight:500">' + c.L[act] + ' · zone hachurée = commandes pas encore livrées</span></div>'
    + '<div class="chart">' + chartSvg(c) + (empty ? '<div class="empty-o"><b style="color:var(--ink)">Pas encore de commandes</b><span>Les commandes passées sur la boutique apparaîtront ici.</span><button class="btn-o" data-a="demo">Générer des données de démonstration</button></div>' : '') + '</div></div>';
}
function delivCard() {
  var act = DB.orders.filter(function (o) { var s = shipOf(o).st; return live(o) && (s === 'preparation' || s === 'route' || (s === 'attente' && o.status === 'confirmee')) }).sort(function (a, b) { return b.at - a.at });
  var cnt = { attente: 0, preparation: 0, route: 0 }; DB.orders.forEach(function (o) { if (!live(o)) return; var s = shipOf(o).st; if (cnt[s] != null) cnt[s]++ });
  var tot = cnt.attente + cnt.preparation + cnt.route || 1;
  var h = '<div class="card"><div class="card-h"><h3>Livraisons en cours</h3><a class="lk" href="#livraisons">Tout voir</a></div><div class="bars">';
  [['attente', 'À préparer'], ['preparation', 'En préparation'], ['route', 'En livraison']].forEach(function (x) { h += '<div><div class="bar-l"><b>' + x[1] + '</b><span class="mut">' + cnt[x[0]] + '</span></div><div class="bar-t"><i style="width:' + Math.round(cnt[x[0]] / tot * 100) + '%"></i></div></div>' });
  h += '</div><div class="rows" style="margin-top:12px">';
  if (!act.length) h += '<p class="mut" style="margin:6px 0 0">Aucune livraison en cours.</p>';
  act.slice(0, 4).forEach(function (o) { var s = shipOf(o); h += '<button class="row" data-a="openOrder" data-no="' + esc(o.no) + '"><span class="kic c-b" style="position:static;box-shadow:none;width:auto;height:auto"><span>' + ic('truck') + '</span></span><span class="rm"><b>' + esc(o.name) + '</b><small>' + esc(o.no) + ' · ' + esc(zoneName(s.zone) || o.city || '') + '</small></span><span class="rr">' + sPill(s.st, SHIP) + '</span></button>' });
  return h + '</div></div>';
}
function recentCard() {
  var os = DB.orders.slice().sort(function (a, b) { return b.at - a.at }).slice(0, 6);
  var h = '<div class="card"><div class="card-h"><h3>Commandes récentes</h3><a class="lk" href="#commandes">Toutes les commandes</a></div>';
  if (!os.length) return h + '<div class="empty"><b>Aucune commande</b><p>Dès qu\'un client commande sur la boutique, elle s\'affiche ici.</p><button class="btn-p sm" data-a="newOrder">' + ic('plus') + 'Saisir une commande</button></div></div>';
  return h + '<div class="rows">' + os.map(orderRow).join('') + '</div></div>';
}
function orderRow(o) { return '<button class="row" data-a="openOrder" data-no="' + esc(o.no) + '">' + avatar(o.name) + '<span class="rm"><b>' + esc(o.name) + '</b><small>' + esc(o.no) + ' · ' + ago(o.at) + '</small></span><span class="rr"><b>' + fmt(o.total) + '</b>' + sPill(o.status) + '</span></button>' }
function topCard() {
  var m = {}; DB.orders.forEach(function (o) { if (!live(o)) return; (o.lines || []).forEach(function (l) { var k = l.id ? 'p' + l.id : l.pack ? 'k' + l.pack : 'n' + l.n; var x = m[k] || (m[k] = { n: l.n, q: 0, r: 0, id: l.id, pack: l.pack }); x.q += +l.q || 0; x.r += (+l.pr || 0) * (+l.q || 0) }) });
  var top = Object.keys(m).map(function (k) { return m[k] }).sort(function (a, b) { return b.q - a.q }).slice(0, 5), mx = top.length ? top[0].q : 1;
  var ls = lowStock();
  var h = '<div class="card"><div class="card-h"><h3>Meilleures ventes</h3><a class="lk" href="#produits">Produits</a></div>';
  if (!top.length) h += '<p class="mut" style="margin:0 0 6px">Pas encore de ventes.</p>';
  h += '<div class="bars">' + top.map(function (t) { var p = t.id ? prod(t.id) : null; return '<div><div class="bar-l"><b>' + esc(p ? p.n : t.n) + '</b><span class="mut">' + t.q + ' vendus · ' + fk(t.r) + '</span></div><div class="bar-t"><i style="width:' + Math.max(6, Math.round(t.q / mx * 100)) + '%"></i></div></div>' }).join('') + '</div>';
  if (ls.length) { h += '<div class="card-h" style="margin:18px 0 6px"><h3 style="font-size:14px;display:flex;gap:8px;align-items:center;color:var(--red)">' + ic('alert') + 'Stock faible (' + ls.length + ')</h3></div><div class="rows">' + ls.slice(0, 4).map(function (p) { var im = (p.imgs || [])[0]; return '<button class="row" data-a="editProd" data-id="' + p.id + '">' + thumb(im) + '<span class="rm"><b>' + esc(p.n) + '</b><small>' + esc(CATS[p.c] || p.c) + '</small></span><span class="rr"><span class="pill" style="color:' + (p.stock ? '#B98A05' : '#E5484D') + ';background:' + (p.stock ? '#FFF4CF' : '#FDEBEC') + '">' + (p.stock ? p.stock + ' restant' + (p.stock > 1 ? 's' : '') : 'Épuisé') + '</span></span></button>' }).join('') + '</div>' }
  return h + '</div>';
}

/* ---------- commandes ---------- */
function orderFilter() {
  var q = ST.oq.toLowerCase().trim();
  return DB.orders.filter(function (o) {
    if (ST.of !== 'all' && o.status !== ST.of) return false;
    if (q && [o.no, o.name, o.phone, o.city, o.address].join(' ').toLowerCase().indexOf(q) < 0) return false; return true;
  }).sort(function (a, b) { return b.at - a.at });
}
function vOrders() {
  var c = { all: DB.orders.length }; Object.keys(STAT).forEach(function (k) { c[k] = 0 }); DB.orders.forEach(function (o) { c[o.status] = (c[o.status] || 0) + 1 });
  var list = orderFilter();
  var h = '<div class="ph"><div><h1>Commandes</h1><p>' + DB.orders.length + ' commande' + (DB.orders.length > 1 ? 's' : '') + ' au total</p></div><div class="acts"><button class="btn-o" data-a="csv">' + ic('dl') + 'Export CSV</button><button class="btn-p" data-a="newOrder">' + ic('plus') + 'Nouvelle commande</button></div></div>';
  h += '<div class="fbar"><div class="chips"><button class="chip' + (ST.of === 'all' ? ' on' : '') + '" data-a="of" data-v="all">Toutes <em>' + c.all + '</em></button>' + Object.keys(STAT).map(function (k) { return '<button class="chip' + (ST.of === k ? ' on' : '') + '" data-a="of" data-v="' + k + '">' + STAT[k][0] + ' <em>' + c[k] + '</em></button>' }).join('') + '</div>'
    + '<label class="sbox">' + ic('search') + '<input id="oq" type="search" placeholder="N°, nom, téléphone, ville…" value="' + esc(ST.oq) + '"></label></div>';
  h += '<div id="olist">' + orderListHtml(list) + '</div>';
  return h;
}
function orderListHtml(list) {
  if (!list.length) return '<div class="empty"><b>Aucune commande</b><p>' + (DB.orders.length ? 'Aucun résultat pour ce filtre.' : 'Les commandes passées sur la boutique arriveront ici automatiquement.') + '</p>' + (DB.orders.length ? '' : '<button class="btn-o" data-a="demo">Générer des données de démonstration</button>') + '</div>';
  var t = '<div class="card only-d" style="padding:6px 10px"><table class="tbl"><thead><tr><th>Commande</th><th>Client</th><th>Date</th><th>Paiement</th><th>Livraison</th><th>Statut</th><th class="num">Total</th></tr></thead><tbody>'
    + list.map(function (o) { var s = shipOf(o); return '<tr data-a="openOrder" data-no="' + esc(o.no) + '"><td><b>' + esc(o.no) + '</b><br><small class="mut">' + (o.lines || []).reduce(function (a, l) { return a + (+l.q || 0) }, 0) + ' article(s)</small></td><td><div class="who">' + avatar(o.name) + '<div><b>' + esc(o.name) + '</b><small>' + esc(o.phone || '') + '</small></div></div></td><td>' + fdate(o.at) + '</td><td>' + esc(o.pay || '') + '<br><small style="color:' + (o.paid ? 'var(--up)' : 'var(--mut)') + ';font-weight:700">' + (o.paid ? 'Payée' : 'Non payée') + '</small></td><td>' + (live(o) ? sPill(s.st, SHIP) : '—') + '</td><td>' + sPill(o.status) + '</td><td class="num"><b>' + fmt(o.total) + '</b></td></tr>' }).join('')
    + '</tbody></table></div>';
  var m = '<div class="card only-m" style="padding:4px 14px"><div class="rows">' + list.map(orderRow).join('') + '</div></div>';
  return t + m;
}
function openOrder(no) {
  var o = order(no); if (!o) return;
  F = clone(o); F._type = 'order'; F.ship = clone(shipOf(o)); F._orig = o.no;
  if (o.status === 'nouvelle' && !o.seen) { o.seen = true; save(); renderNav() }
  openSheet('Commande ' + o.no);
}
function sbOrder() {
  var o = F, s = o.ship, c = pkey(o.phone), wa = String(o.phone || '').replace(/\D/g, '');
  if (wa && wa.length === 9) wa = '221' + wa;
  var h = '<div class="fs"><h4>Statut de la commande <span class="mut" style="font-weight:600">' + fdate(o.at) + '</span></h4><div class="steps">' + Object.keys(STAT).map(function (k) { var on = o.status === k; return '<button data-a="fstat" data-v="' + k + '" class="' + (on ? 'on' : '') + '" style="' + (on ? 'background:' + STAT[k][1] : '') + '">' + STAT[k][0] + '</button>' }).join('') + '</div>'
    + '<div class="sw-row"><div>Paiement · ' + esc(o.pay || '—') + '<small>' + (o.paid ? 'Encaissé' : 'En attente d\'encaissement') + '</small></div><button class="tg' + (o.paid ? ' on' : '') + '" data-a="fpaid" role="switch" aria-checked="' + !!o.paid + '" aria-label="Commande payée"></button></div></div>';
  h += '<div class="fs"><h4>Client' + (c || o.name ? '<button class="btn-o" data-a="openClient" data-k="' + esc(c || ('n-' + String(o.name || '').toLowerCase().trim())) + '">Fiche client</button>' : '') + '</h4><dl class="dl2"><dt>Nom</dt><dd>' + esc(o.name) + '</dd><dt>Téléphone</dt><dd>' + esc(o.phone || '—') + '</dd><dt>Adresse</dt><dd>' + esc(o.address || '—') + '</dd><dt>Ville</dt><dd>' + esc(o.city || '—') + '</dd></dl>'
    + (o.phone ? '<div class="links"><a class="btn-o" href="tel:' + esc(o.phone) + '">' + ic('phone') + 'Appeler</a>' + (wa ? '<a class="btn-o" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + wa + '?text=' + encodeURIComponent('Bonjour ' + o.name + ', ici LEYTI au sujet de votre commande ' + o.no + '.') + '">' + ic('wa') + 'WhatsApp</a>' : '') + '</div>' : '') + '</div>';
  h += '<div class="fs"><h4>Articles</h4><div>' + (o.lines || []).map(function (l) { var p = l.id ? prod(l.id) : null, k = l.pack ? pack(l.pack) : null, im = p ? (p.imgs || [])[0] : k ? (k.img || ((prod((k.items || [])[0]) || {}).imgs || [])[0]) : ''; return '<div class="ln">' + thumb(im) + '<div class="rm"><b>' + esc(l.n) + '</b><small>' + esc(l.s || '') + ' · x' + l.q + '</small></div><b>' + fmt((+l.pr || 0) * (+l.q || 0)) + '</b></div>' }).join('') + '</div>'
    + '<div class="tot"><div><span class="mut">Sous-total</span><span>' + fmt(o.sub) + '</span></div>' + (o.disc ? '<div><span class="mut">Remise ' + (o.discp || '') + '%</span><span>− ' + fmt(o.disc) + '</span></div>' : '') + '<div><span class="mut">Livraison</span><span>' + (s.fee ? fmt(s.fee) : '—') + '</span></div><div class="big"><span>Total à encaisser</span><span>' + fmt((+o.total || 0) + (+s.fee || 0)) + '</span></div></div></div>';
  var zs = DB.settings.zones || [], ds = DB.settings.drivers || [];
  h += '<div class="fs" id="f-ship"><h4>Livraison</h4><div class="steps">' + Object.keys(SHIP).map(function (k) { var on = s.st === k; return '<button data-a="fship" data-v="' + k + '" class="' + (on ? 'on' : '') + '" style="' + (on ? 'background:' + SHIP[k][1] : '') + '">' + SHIP[k][0] + '</button>' }).join('') + '</div>'
    + '<div class="f2"><label class="f"><span>Zone</span><select class="in" data-f="ship.zone" data-rr="1"><option value="">— Choisir —</option>' + zs.map(function (z) { return '<option value="' + z.id + '"' + (s.zone === z.id ? ' selected' : '') + '>' + esc(z.name) + ' (' + fmt(z.fee) + ')</option>' }).join('') + '</select></label>'
    + '<label class="f"><span>Livreur</span><select class="in" data-f="ship.driver"><option value="">— Non assigné —</option>' + ds.map(function (d) { return '<option value="' + d.id + '"' + (s.driver === d.id ? ' selected' : '') + '>' + esc(d.name) + '</option>' }).join('') + '</select></label></div>'
    + '<div class="f2"><label class="f"><span>Frais de livraison (CFA)</span><input class="in" type="number" min="0" step="500" data-f="ship.fee" data-num="1" value="' + (+s.fee || 0) + '"></label><label class="f"><span>Date prévue</span><input class="in" type="date" data-f="ship.eta" value="' + esc(s.eta || '') + '"></label></div>'
    + '<label class="f"><span>N° de suivi / référence</span><input class="in" data-f="ship.track" value="' + esc(s.track || '') + '" placeholder="Facultatif"></label>'
    + (ds.length ? '' : '<p class="hint">Ajoute tes livreurs et tes zones dans <b>Livraisons → Livreurs & zones</b>.</p>')
    + ((s.hist || []).length ? '<div><span class="hint">Historique</span>' + s.hist.slice().reverse().map(function (x) { return '<div class="ln" style="padding:6px 0">' + sPill(x.st, SHIP) + '<small class="mut" style="margin-left:auto">' + fdate(x.at) + '</small></div>' }).join('') + '</div>' : '') + '</div>';
  h += '<div class="fs"><h4>Note interne</h4><textarea class="in" data-f="note" placeholder="Visible uniquement par l\'équipe">' + esc(o.note || '') + '</textarea></div>';
  h += '<button class="btn-d" data-a="fdel">Supprimer cette commande</button>';
  return h;
}
function saveOrder() {
  var i = DB.orders.findIndex(function (x) { return x.no === F._orig }); if (i < 0) return;
  var old = DB.orders[i], o = clone(F); delete o._type; delete o._orig;
  var os = shipOf(old).st;
  if (o.ship.st !== os) {
    o.ship.hist = (o.ship.hist || []).concat([{ st: o.ship.st, at: Date.now() }]);
    if (o.ship.st === 'route' && (o.status === 'nouvelle' || o.status === 'confirmee')) o.status = 'expediee';
    if (o.ship.st === 'livree' && o.status !== 'annulee') o.status = 'livree';
    if ((o.ship.st === 'preparation') && o.status === 'nouvelle') o.status = 'confirmee';
  }
  if (o.status !== old.status) {
    if (o.status === 'livree' && o.ship.st !== 'livree') { o.ship.st = 'livree'; o.ship.hist = (o.ship.hist || []).concat([{ st: 'livree', at: Date.now() }]) }
    if (o.status === 'expediee' && (o.ship.st === 'attente' || o.ship.st === 'preparation')) { o.ship.st = 'route'; o.ship.hist = (o.ship.hist || []).concat([{ st: 'route', at: Date.now() }]) }
  }
  o.seen = true; syncStock(o); DB.orders[i] = o;
  if (save()) { toast('Commande enregistrée'); closeSheet(); render() }
}

/* nouvelle commande (téléphone, WhatsApp, boutique physique…) */
function newOrder(pref) {
  var c = pref || {};
  F = { _type: 'neworder', name: c.name || '', phone: c.phone || '', address: c.address || '', city: c.city || 'Dakar', pay: (DB.settings.pays || [])[0] || 'Wave', lines: [], applyDisc: true, status: 'confirmee', paid: false, zone: '', _p: '', _s: '', _q: 1 };
  openSheet('Nouvelle commande', 'Créer');
}
function sbNewOrder() {
  var ps = DB.products.slice().sort(function (a, b) { return String(a.n).localeCompare(b.n) }), p = prod(F._p), ss = p ? sizesOf(p) : [];
  var sub = F.lines.reduce(function (a, l) { return a + l.pr * l.q }, 0), dp = F.applyDisc ? (+DB.settings.discount || 0) : 0, disc = sub * dp / 100, z = (DB.settings.zones || []).filter(function (x) { return x.id === F.zone })[0];
  var h = '<div class="fs"><h4>Client</h4><div class="f2"><label class="f"><span>Nom complet *</span><input class="in" data-f="name" value="' + esc(F.name) + '" autocomplete="off"></label><label class="f"><span>Téléphone *</span><input class="in" type="tel" data-f="phone" value="' + esc(F.phone) + '"></label></div>'
    + '<div class="f2"><label class="f"><span>Adresse</span><input class="in" data-f="address" value="' + esc(F.address) + '"></label><label class="f"><span>Ville</span><input class="in" data-f="city" value="' + esc(F.city) + '"></label></div></div>';
  h += '<div class="fs"><h4>Articles</h4><div class="ol-add"><label class="f"><span>Produit</span><select class="in" data-f="_p" data-rr="1"><option value="">— Choisir —</option>' + ps.map(function (x) { return '<option value="' + x.id + '"' + (+F._p === +x.id ? ' selected' : '') + (x.stock === 0 ? ' disabled' : '') + '>' + esc(x.n) + ' · ' + fmt(x.p) + (x.stock === 0 ? ' (épuisé)' : '') + '</option>' }).join('') + '</select></label>'
    + '<label class="f"><span>Taille</span><select class="in" data-f="_s">' + ss.map(function (s) { return '<option' + (F._s === s ? ' selected' : '') + '>' + s + '</option>' }).join('') + '</select></label>'
    + '<label class="f"><span>Qté</span><input class="in" type="number" min="1" data-f="_q" data-num="1" value="' + (F._q || 1) + '"></label><button class="btn-p" data-a="olAdd" style="height:46px">' + ic('plus') + '</button></div>'
    + (F.lines.length ? '<div>' + F.lines.map(function (l, i) { var pp = prod(l.id); return '<div class="ln">' + thumb(pp && (pp.imgs || [])[0]) + '<div class="rm"><b>' + esc(l.n) + '</b><small>' + esc(l.s) + ' · x' + l.q + ' · ' + fmt(l.pr) + '</small></div><b>' + fmt(l.pr * l.q) + '</b><button class="btn-o round" data-a="olDel" data-i="' + i + '" aria-label="Retirer">' + ic('x') + '</button></div>' }).join('') + '</div>' : '<p class="hint">Ajoute au moins un article.</p>')
    + '<div class="sw-row"><div>Appliquer la remise du site<small>' + (+DB.settings.discount || 0) + '% sur le sous-total</small></div><button class="tg' + (F.applyDisc ? ' on' : '') + '" data-a="ftog" data-k="applyDisc" role="switch" aria-checked="' + F.applyDisc + '" aria-label="Appliquer la remise"></button></div>'
    + '<div class="tot"><div><span class="mut">Sous-total</span><span>' + fmt(sub) + '</span></div>' + (disc ? '<div><span class="mut">Remise ' + dp + '%</span><span>− ' + fmt(disc) + '</span></div>' : '') + '<div><span class="mut">Livraison</span><span>' + (z ? fmt(z.fee) : '—') + '</span></div><div class="big"><span>Total</span><span>' + fmt(sub - disc + (z ? z.fee : 0)) + '</span></div></div></div>';
  h += '<div class="fs"><h4>Paiement & livraison</h4><div class="f2"><label class="f"><span>Moyen de paiement</span><select class="in" data-f="pay">' + (DB.settings.pays || PAYS).map(function (m) { return '<option' + (F.pay === m ? ' selected' : '') + '>' + esc(m) + '</option>' }).join('') + '</select></label>'
    + '<label class="f"><span>Zone de livraison</span><select class="in" data-f="zone" data-rr="1"><option value="">— Aucune —</option>' + (DB.settings.zones || []).map(function (x) { return '<option value="' + x.id + '"' + (F.zone === x.id ? ' selected' : '') + '>' + esc(x.name) + '</option>' }).join('') + '</select></label></div>'
    + '<div class="sw-row"><div>Déjà payée</div><button class="tg' + (F.paid ? ' on' : '') + '" data-a="ftog" data-k="paid" role="switch" aria-checked="' + F.paid + '" aria-label="Déjà payée"></button></div></div>';
  return h;
}
function saveNewOrder() {
  if (!F.name.trim() || !F.phone.trim()) { toast('Nom et téléphone obligatoires'); return }
  if (!F.lines.length) { toast('Ajoute au moins un article'); return }
  var sub = F.lines.reduce(function (a, l) { return a + l.pr * l.q }, 0), dp = F.applyDisc ? (+DB.settings.discount || 0) : 0, z = (DB.settings.zones || []).filter(function (x) { return x.id === F.zone })[0];
  var no; do { no = 'AI-' + Math.floor(100000 + Math.random() * 899999) } while (order(no));
  var o = { no: no, name: F.name.trim(), phone: F.phone.trim(), address: F.address.trim(), city: F.city.trim(), pay: F.pay, lines: F.lines.map(function (l) { return { n: l.n, s: l.s, q: l.q, pr: l.pr, id: l.id } }), sub: sub, disc: sub * dp / 100, discp: dp, total: sub * (100 - dp) / 100, status: 'confirmee', paid: !!F.paid, at: Date.now(), seen: true, src: 'admin', ship: { st: 'attente', zone: F.zone, fee: z ? z.fee : 0, driver: '', eta: '', track: '', hist: [{ st: 'attente', at: Date.now() }] } };
  syncStock(o); DB.orders.push(o);
  if (save()) { toast('Commande ' + no + ' créée'); closeSheet(); go('commandes'); render() }
}

/* ---------- produits & packs ---------- */
function vProducts() {
  var h = '<div class="ph"><div><h1>Produits</h1><p>' + DB.products.length + ' produits · ' + DB.packs.length + ' packs</p></div><div class="acts">' + (ST.pt === 'p' ? '<button class="btn-p" data-a="newProd">' + ic('plus') + 'Ajouter un produit</button>' : '<button class="btn-p" data-a="newPack">' + ic('plus') + 'Créer un pack</button>') + '</div></div>';
  h += '<div class="fbar"><div class="chips"><button class="chip' + (ST.pt === 'p' ? ' on' : '') + '" data-a="pt" data-v="p">' + ic('tag') + 'Produits <em>' + DB.products.length + '</em></button><button class="chip' + (ST.pt === 'k' ? ' on' : '') + '" data-a="pt" data-v="k">' + ic('box') + 'Packs <em>' + DB.packs.length + '</em></button></div></div>';
  if (ST.pt === 'k') return h + packsHtml();
  var F2 = [['all', 'Tous'], ['in', 'En stock'], ['low', 'Stock faible'], ['out', 'Épuisés'], ['hid', 'Masqués']];
  h += '<div class="fbar"><label class="sbox">' + ic('search') + '<input id="pq" type="search" placeholder="Rechercher un produit…" value="' + esc(ST.pq) + '"></label><select class="chip" id="pcat" aria-label="Catégorie"><option value="all">Toutes catégories</option>' + Object.keys(CATS).map(function (k) { return '<option value="' + k + '"' + (ST.pcat === k ? ' selected' : '') + '>' + esc(CATS[k]) + '</option>' }).join('') + '</select></div>';
  h += '<div class="fbar"><div class="chips">' + F2.map(function (f) { return '<button class="chip' + (ST.pf === f[0] ? ' on' : '') + '" data-a="pf" data-v="' + f[0] + '">' + f[1] + '</button>' }).join('') + '</div></div>';
  h += '<div id="plist">' + prodGrid() + '</div>';
  return h;
}
function prodGrid() {
  var q = ST.pq.toLowerCase().trim(), L = +DB.settings.lowStock || 3;
  var list = DB.products.filter(function (p) {
    if (ST.pcat !== 'all' && p.c !== ST.pcat) return false;
    if (q && (p.n + ' ' + (p.d || '')).toLowerCase().indexOf(q) < 0) return false;
    var st = typeof p.stock === 'number' ? p.stock : null;
    if (ST.pf === 'in' && st === 0) return false; if (ST.pf === 'low' && !(st !== null && st > 0 && st <= L)) return false; if (ST.pf === 'out' && st !== 0) return false; if (ST.pf === 'hid' && p.visible !== false) return false;
    return true;
  }).sort(function (a, b) { return (a.ord || 0) - (b.ord || 0) });
  if (!list.length) return '<div class="empty"><b>Aucun produit</b><p>Modifie les filtres ou ajoute un nouveau produit.</p><button class="btn-p sm" data-a="newProd">' + ic('plus') + 'Ajouter un produit</button></div>';
  return '<div class="pgrid">' + list.map(function (p) {
    var st = typeof p.stock === 'number' ? p.stock : null, s = imgSrc((p.imgs || [])[0]);
    var sp = st === null ? '<span class="pill stk" style="background:#fff;color:var(--mut)">∞</span>' : st === 0 ? '<span class="pill stk" style="background:#FDEBEC;color:#E5484D">Épuisé</span>' : st <= L ? '<span class="pill stk" style="background:#FFF4CF;color:#B98A05">' + st + ' en stock</span>' : '<span class="pill stk" style="background:#fff;color:var(--up)">' + st + ' en stock</span>';
    return '<div class="pc' + (p.visible === false ? ' off' : '') + '"><button class="pim" data-a="editProd" data-id="' + p.id + '" aria-label="Modifier ' + esc(p.n) + '">' + (s ? '<img src="' + s + '" alt="" loading="lazy">' : '<span class="noimg" style="background:' + ((p.o || [])[0] && String(p.o[0]).charAt(0) === '#' ? p.o[0] : '#EEF1EC') + '">' + ic('img') + '</span>') + (p.b ? '<span class="tag">' + esc(p.b) + '</span>' : '') + sp + '</button>'
      + '<div class="pb"><b>' + esc(p.n) + '</b><small>' + esc(CATS[p.c] || p.c) + '</small><div class="pf"><strong>' + fmt(p.p) + '</strong><button class="tg' + (p.visible !== false ? ' on' : '') + '" data-a="togProd" data-id="' + p.id + '" role="switch" aria-checked="' + (p.visible !== false) + '" aria-label="Visible sur la boutique" title="Visible sur la boutique"></button></div></div></div>';
  }).join('') + '</div>';
}
function packsHtml() {
  if (!DB.packs.length) return '<div class="empty"><b>Aucun pack</b><p>Regroupe plusieurs produits avec une remise.</p><button class="btn-p sm" data-a="newPack">' + ic('plus') + 'Créer un pack</button></div>';
  return '<div class="card" style="padding:4px 14px"><div class="rows">' + DB.packs.slice().sort(function (a, b) { return (a.ord || 0) - (b.ord || 0) }).map(function (k) {
    var im = k.img || ((prod((k.items || [])[0]) || {}).imgs || [])[0];
    return '<div class="row">' + thumb(im) + '<button class="rm" data-a="editPack" data-id="' + k.id + '" style="text-align:left"><b>' + esc(k.n) + '</b><small>' + (k.items || []).length + ' pièces · −' + Math.round((+k.off || 0) * 100) + '% · <s>' + fmt(packList(k)) + '</s> ' + fmt(packPrice(k)) + '</small></button><span class="rr"><button class="tg' + (k.visible !== false ? ' on' : '') + '" data-a="togPack" data-id="' + k.id + '" role="switch" aria-checked="' + (k.visible !== false) + '" aria-label="Visible"></button></span></div>';
  }).join('') + '</div></div>';
}
function editProd(id) {
  var p = id ? prod(id) : null;
  F = p ? clone(p) : { id: null, n: '', c: 'ensembles', s: [], p: '', t: 'suit', o: ['#1E1A18'], b: '', d: '', imgs: [], stock: 10, visible: true };
  F._type = 'prod'; F._stockOn = typeof F.stock === 'number'; if (!F._stockOn) F.stock = 10;
  openSheet(p ? 'Modifier le produit' : 'Nouveau produit', p ? 'Enregistrer' : 'Ajouter');
}
function sbProd() {
  var h = '<div class="fs"><h4>Photos <span class="mut" style="font-weight:600">La 1<sup>re</sup> est la photo principale</span></h4><div class="imgs">' + F.imgs.map(function (id, i) { return '<div class="im"><img src="' + imgSrc(id) + '" alt="">' + (i === 0 ? '<span class="first">Principale</span>' : '<button data-a="imgFirst" data-i="' + i + '" style="left:5px;right:auto" aria-label="Mettre en principale" title="Mettre en principale">' + ic('star') + '</button>') + '<button data-a="imgDel" data-i="' + i + '" aria-label="Retirer la photo">' + ic('x') + '</button></div>' }).join('') + '<button class="add" data-a="imgAdd">' + ic('img') + 'Ajouter</button></div></div>';
  h += '<div class="fs"><h4>Informations</h4><label class="f"><span>Nom du produit *</span><input class="in" data-f="n" value="' + esc(F.n) + '" placeholder="Ex : Ensemble Lin Beige"></label>'
    + '<div class="f2"><label class="f"><span>Catégorie</span><select class="in" data-f="c">' + Object.keys(CATS).map(function (k) { return '<option value="' + k + '"' + (F.c === k ? ' selected' : '') + '>' + esc(CATS[k]) + '</option>' }).join('') + '</select></label><label class="f"><span>Prix (CFA) *</span><input class="in" type="number" min="0" step="500" data-f="p" data-num="1" value="' + esc(F.p) + '"></label></div>'
    + '<label class="f"><span>Description</span><textarea class="in" data-f="d" placeholder="Matière, coupe, conseils de style…">' + esc(F.d) + '</textarea></label>'
    + '<label class="f"><span>Étiquette</span><input class="in" data-f="b" list="badges" value="' + esc(F.b) + '" placeholder="Aucune"><datalist id="badges">' + BADGES.map(function (b) { return '<option value="' + b + '">' }).join('') + '</datalist></label></div>';
  h += '<div class="fs"><h4>Stock</h4><div class="sw-row"><div>Suivre le stock<small>Désactivé = quantité illimitée</small></div><button class="tg' + (F._stockOn ? ' on' : '') + '" data-a="ftog" data-k="_stockOn" role="switch" aria-checked="' + F._stockOn + '" aria-label="Suivre le stock"></button></div>'
    + (F._stockOn ? '<label class="f"><span>Quantité disponible</span><input class="in" type="number" min="0" data-f="stock" data-num="1" value="' + (+F.stock || 0) + '"></label><p class="hint">À 0, le produit s\'affiche « Épuisé » sur la boutique.</p>' : '') + '</div>';
  h += '<div class="fs"><h4>Occasions</h4><div class="opts">' + Object.keys(STY).map(function (k) { return '<button class="opt' + ((F.s || []).indexOf(k) > -1 ? ' on' : '') + '" data-a="fsty" data-v="' + k + '">' + esc(STY[k][0]) + '</button>' }).join('') + '</div></div>';
  h += '<div class="fs"><h4>Couleurs <span class="mut" style="font-weight:600">affichées si pas de photo</span></h4><div class="opts">' + PAL.map(function (c) { return '<button class="opt' + ((F.o || []).indexOf(c[1]) > -1 ? ' on' : '') + '" data-a="fcol" data-v="' + c[1] + '"><i class="sq" style="background:' + c[1] + '"></i>' + c[0] + '</button>' }).join('') + '</div></div>';
  h += '<div class="fs"><div class="sw-row"><div>Visible sur la boutique<small>Masqué = invisible pour les clients</small></div><button class="tg' + (F.visible !== false ? ' on' : '') + '" data-a="ftog" data-k="visible" role="switch" aria-checked="' + (F.visible !== false) + '" aria-label="Visible"></button></div></div>';
  if (F.id) h += '<button class="btn-o" data-a="dupProd" style="justify-self:start">' + ic('copy') + 'Dupliquer ce produit</button><button class="btn-d" data-a="fdel">Supprimer ce produit</button>';
  return h;
}
function saveProd() {
  if (!String(F.n).trim()) { toast('Donne un nom au produit'); return }
  if (!(+F.p > 0)) { toast('Indique un prix'); return }
  var p = clone(F); var on = p._stockOn; delete p._type; delete p._stockOn;
  p.n = String(p.n).trim(); p.p = Math.round(+p.p); p.stock = on ? Math.max(0, Math.round(+p.stock || 0)) : null;
  if (!p.o || !p.o.length) p.o = ['#1E1A18'];
  if (!p.id) { p.id = nextId(DB.products); p.t = CATSHAPE[p.c] || 'tee'; p.ord = Math.min.apply(null, [0].concat(DB.products.map(function (x) { return +x.ord || 0 }))) - 1; DB.products.push(p) }
  else { var i = DB.products.findIndex(function (x) { return +x.id === +p.id }); if (DB.products[i].c !== p.c) p.t = CATSHAPE[p.c] || p.t; DB.products[i] = p }
  DB.settings.seeded = true;
  if (save()) { toast('Produit enregistré'); closeSheet(); render() }
}
function editPack(id) {
  var k = id ? pack(id) : null;
  F = k ? clone(k) : { id: null, n: '', d: '', off: .1, items: [], img: '', visible: true };
  F._type = 'pack'; F._off = Math.round((+F.off || 0) * 100); F._q = '';
  openSheet(k ? 'Modifier le pack' : 'Nouveau pack', k ? 'Enregistrer' : 'Créer');
}
function sbPack() {
  var q = String(F._q || '').toLowerCase();
  var pv = { items: F.items, off: (+F._off || 0) / 100 };
  var h = '<div class="fs"><h4>Informations</h4><label class="f"><span>Nom du pack *</span><input class="in" data-f="n" value="' + esc(F.n) + '"></label><label class="f"><span>Description</span><textarea class="in" data-f="d">' + esc(F.d) + '</textarea></label>'
    + '<label class="f"><span>Remise du pack (%)</span><input class="in" type="number" min="0" max="90" data-f="_off" data-num="1" data-rr="1" value="' + F._off + '"></label>'
    + '<p class="ok-note">' + F.items.length + ' pièce(s) · prix normal ' + fmt(packList(pv)) + ' → prix du pack ' + fmt(packPrice(pv)) + '</p></div>';
  h += '<div class="fs"><h4>Photo du pack <span class="mut" style="font-weight:600">facultatif</span></h4><div class="imgs">' + (F.img ? '<div class="im"><img src="' + imgSrc(F.img) + '" alt=""><button data-a="pimgDel" aria-label="Retirer">' + ic('x') + '</button></div>' : '<button class="add" data-a="pimgAdd">' + ic('img') + 'Ajouter</button>') + '</div><p class="hint">Sans photo, celle du premier produit est utilisée.</p></div>';
  h += '<div class="fs"><h4>Produits du pack (2 minimum)</h4><label class="sbox">' + ic('search') + '<input data-f="_q" data-rr="1" data-keep="1" type="search" placeholder="Filtrer…" value="' + esc(F._q) + '"></label><div class="pick">' + DB.products.filter(function (p) { return !q || p.n.toLowerCase().indexOf(q) > -1 }).map(function (p) { return '<label><input type="checkbox" data-a="pkItem" data-id="' + p.id + '"' + (F.items.indexOf(+p.id) > -1 ? ' checked' : '') + '>' + thumb((p.imgs || [])[0]) + '<span style="flex:1;min-width:0"><b style="display:block;font-size:13px">' + esc(p.n) + '</b><small class="mut">' + fmt(p.p) + '</small></span></label>' }).join('') + '</div></div>';
  h += '<div class="fs"><div class="sw-row"><div>Visible sur la boutique</div><button class="tg' + (F.visible !== false ? ' on' : '') + '" data-a="ftog" data-k="visible" role="switch" aria-checked="' + (F.visible !== false) + '" aria-label="Visible"></button></div></div>';
  if (F.id) h += '<button class="btn-d" data-a="fdel">Supprimer ce pack</button>';
  return h;
}
function savePack() {
  if (!String(F.n).trim()) { toast('Donne un nom au pack'); return }
  if (F.items.length < 2) { toast('Choisis au moins 2 produits'); return }
  var k = clone(F); k.off = Math.min(90, Math.max(0, +k._off || 0)) / 100; delete k._type; delete k._off; delete k._q; k.n = String(k.n).trim();
  if (!k.id) { k.id = nextId(DB.packs); k.ord = DB.packs.length; DB.packs.push(k) } else { var i = DB.packs.findIndex(function (x) { return +x.id === +k.id }); DB.packs[i] = k }
  DB.settings.seeded = true; if (save()) { toast('Pack enregistré'); closeSheet(); render() }
}

/* ---------- livraisons ---------- */
function vDeliv() {
  var os = DB.orders.filter(live), c = { attente: 0, preparation: 0, route: 0, livree: 0, echec: 0 }, a0 = startOfMonth(new Date(), 0);
  os.forEach(function (o) { var s = shipOf(o); c[s.st] = (c[s.st] || 0) + 1 });
  var lm = os.filter(function (o) { return shipOf(o).st === 'livree' && o.at >= a0 }).length;
  var h = '<div class="ph"><div><h1>Livraisons</h1><p>Suivi des colis, livreurs et zones de livraison</p></div><div class="acts"><button class="btn-p" data-a="logi">' + ic('route') + 'Livreurs & zones</button></div></div>';
  h += '<div class="mini-k">' + mk('À préparer', c.attente + c.preparation, 'box', 'c-y') + mk('En livraison', c.route, 'truck', 'c-b') + mk('Livrées ce mois', lm, 'check', 'c-g') + mk('Échecs', c.echec, 'alert', 'c-r') + '</div>';
  var FL = [['actifs', 'En cours'], ['attente', 'À préparer'], ['preparation', 'En préparation'], ['route', 'En livraison'], ['livree', 'Livrées'], ['echec', 'Échecs'], ['all', 'Toutes']];
  h += '<div class="fbar"><div class="chips">' + FL.map(function (f) { return '<button class="chip' + (ST.lf === f[0] ? ' on' : '') + '" data-a="lf" data-v="' + f[0] + '">' + f[1] + '</button>' }).join('') + '</div><label class="sbox">' + ic('search') + '<input id="lq" type="search" placeholder="N°, client, livreur…" value="' + esc(ST.lq) + '"></label></div>';
  h += '<div id="dlist">' + delivList() + '</div>';
  h += '<div class="g2 eq">' + driversCard() + zonesCard() + '</div>';
  return h;
}
function mk(t, v, i, c) { return '<div class="mk"><span class="kic ' + c + '"><span>' + ic(i) + '</span></span><div><b>' + nb(v) + '</b><small>' + t + '</small></div></div>' }
function delivList() {
  var q = ST.lq.toLowerCase().trim();
  var list = DB.orders.filter(live).filter(function (o) {
    var s = shipOf(o).st;
    if (ST.lf === 'actifs' && (s === 'livree' || s === 'echec')) return false;
    if (ST.lf !== 'actifs' && ST.lf !== 'all' && s !== ST.lf) return false;
    if (q) { var d = driverOf(shipOf(o).driver); if ([o.no, o.name, o.phone, o.city, d ? d.name : ''].join(' ').toLowerCase().indexOf(q) < 0) return false }
    return true;
  }).sort(function (a, b) { return b.at - a.at });
  if (!list.length) return '<div class="empty"><b>Aucune livraison</b><p>' + (DB.orders.length ? 'Rien dans cette catégorie pour le moment.' : 'Les livraisons sont créées à partir des commandes.') + '</p></div>';
  var more = list.length > 60; list = list.slice(0, 60);
  return '<div class="dl">' + list.map(function (o) {
    var s = shipOf(o), d = driverOf(s.driver), idx = SHIP_ORD.indexOf(s.st), ko = s.st === 'echec';
    var tr = '<div class="track">' + SHIP_ORD.map(function (k, i) { var cl = ko && i === SHIP_ORD.length - 1 ? 'ko' : (i < idx || s.st === 'livree') ? 'ok' : i === idx ? 'cur' : ''; return (i ? '<s class="' + (i <= idx || s.st === 'livree' ? 'ok' : '') + '"></s>' : '') + '<i class="' + cl + '"></i>' }).join('') + '</div><div class="tlab"><span>Préparer</span><span>Emballé</span><span>En route</span><span>' + (ko ? 'Échec' : 'Livré') + '</span></div>';
    var nxt = s.st === 'attente' ? 'Commencer la préparation' : s.st === 'preparation' ? 'Remettre au livreur' : s.st === 'route' ? 'Marquer livrée' : '';
    return '<div class="dc"><div class="dc-h"><div><b>' + esc(o.name) + '</b><small>' + esc(o.no) + ' · ' + ago(o.at) + '</small></div>' + sPill(s.st, SHIP) + '</div>' + tr
      + '<dl class="dc-m"><dt>' + ic('pin').replace('class="i"', 'class="i" style="width:15px;height:15px"') + '</dt><dd>' + esc([o.address, o.city].filter(Boolean).join(', ') || '—') + '</dd><dt>Zone</dt><dd>' + esc(zoneName(s.zone) || '—') + '</dd><dt>Livreur</dt><dd>' + (d ? esc(d.name) : '<span style="color:#E07A1F">Non assigné</span>') + '</dd>' + (s.eta ? '<dt>Prévue</dt><dd>' + fday(s.eta) + '</dd>' : '') + '</dl>'
      + '<div class="dc-f"><button class="btn-o" data-a="openOrder" data-no="' + esc(o.no) + '">Détails</button>' + (nxt ? '<button class="btn-p sm" data-a="shipNext" data-no="' + esc(o.no) + '">' + nxt + '</button>' : '<b style="color:var(--g6)">' + fmt((+o.total || 0) + (+s.fee || 0)) + '</b>') + '</div></div>';
  }).join('') + '</div>' + (more ? '<p class="hint" style="text-align:center">Affichage des 60 plus récentes — utilise la recherche pour affiner.</p>' : '');
}
function driversCard() {
  var ds = DB.settings.drivers || [];
  var h = '<div class="card"><div class="card-h"><h3>Livreurs</h3><button class="lk" data-a="logi">Gérer</button></div>';
  if (!ds.length) return h + '<p class="mut" style="margin:0">Aucun livreur enregistré.</p></div>';
  return h + '<div class="rows">' + ds.map(function (d) { var n = DB.orders.filter(function (o) { var s = shipOf(o); return live(o) && s.driver === d.id && s.st === 'route' }).length, t = DB.orders.filter(function (o) { var s = shipOf(o); return s.driver === d.id && s.st === 'livree' }).length; return '<div class="row">' + avatar(d.name) + '<span class="rm"><b>' + esc(d.name) + '</b><small>' + esc(d.phone || '') + '</small></span><span class="rr"><b>' + n + ' en cours</b><small class="mut">' + t + ' livrées</small></span></div>' }).join('') + '</div></div>';
}
function zonesCard() {
  var zs = DB.settings.zones || [];
  return '<div class="card"><div class="card-h"><h3>Zones & tarifs</h3><button class="lk" data-a="logi">Modifier</button></div>' + (zs.length ? '<div class="rows">' + zs.map(function (z) { return '<div class="row"><span class="kic c-g" style="position:static;box-shadow:none;width:auto;height:auto"><span>' + ic('pin') + '</span></span><span class="rm"><b>' + esc(z.name) + '</b><small>Délai ' + esc(z.delay || '—') + '</small></span><span class="rr"><b>' + fmt(z.fee) + '</b></span></div>' }).join('') + '</div>' : '<p class="mut" style="margin:0">Aucune zone définie.</p>') + '</div>';
}
function shipNext(no) {
  var o = order(no); if (!o) return; var s = clone(shipOf(o)), i = SHIP_ORD.indexOf(s.st); if (i < 0 || i >= 3) return;
  s.st = SHIP_ORD[i + 1]; s.hist = (s.hist || []).concat([{ st: s.st, at: Date.now() }]); o.ship = s;
  if (s.st === 'preparation' && o.status === 'nouvelle') o.status = 'confirmee';
  if (s.st === 'route' && (o.status === 'nouvelle' || o.status === 'confirmee')) o.status = 'expediee';
  if (s.st === 'livree') o.status = 'livree';
  o.seen = true; syncStock(o);
  if (save()) { toast(o.no + ' → ' + SHIP[s.st][0]); render() }
}
function openLogi() { F = { _type: 'logi', drivers: clone(DB.settings.drivers || []), zones: clone(DB.settings.zones || []) }; openSheet('Livreurs & zones') }
function sbLogi() {
  var h = '<div class="fs"><h4>Livreurs <button class="btn-o" data-a="dAdd">' + ic('plus') + 'Ajouter</button></h4>' + (F.drivers.length ? '' : '<p class="hint">Aucun livreur pour le moment.</p>') + F.drivers.map(function (d, i) { return '<div class="f2" style="align-items:end"><label class="f"><span>Nom</span><input class="in" data-f="drivers.' + i + '.name" value="' + esc(d.name) + '"></label><label class="f"><span>Téléphone</span><div style="display:flex;gap:8px"><input class="in" type="tel" data-f="drivers.' + i + '.phone" value="' + esc(d.phone || '') + '"><button class="btn-o round red" style="height:46px;width:46px;flex:none" data-a="dDel" data-i="' + i + '" aria-label="Supprimer">' + ic('x') + '</button></div></label></div>' }).join('') + '</div>';
  h += '<div class="fs"><h4>Zones de livraison <button class="btn-o" data-a="zAdd">' + ic('plus') + 'Ajouter</button></h4>' + F.zones.map(function (z, i) { return '<div style="display:grid;gap:8px;padding-bottom:12px;border-bottom:1px solid var(--line)"><label class="f"><span>Zone</span><input class="in" data-f="zones.' + i + '.name" value="' + esc(z.name) + '"></label><div style="display:grid;grid-template-columns:1fr 1fr 46px;gap:8px;align-items:end"><label class="f"><span>Tarif (CFA)</span><input class="in" type="number" min="0" step="500" data-num="1" data-f="zones.' + i + '.fee" value="' + (+z.fee || 0) + '"></label><label class="f"><span>Délai</span><input class="in" data-f="zones.' + i + '.delay" value="' + esc(z.delay || '') + '"></label><button class="btn-o round red" style="height:46px;width:46px" data-a="zDel" data-i="' + i + '" aria-label="Supprimer">' + ic('x') + '</button></div></div>' }).join('') + '</div>';
  return h;
}
function saveLogi() {
  DB.settings.drivers = F.drivers.filter(function (d) { return String(d.name).trim() });
  DB.settings.zones = F.zones.filter(function (z) { return String(z.name).trim() });
  if (save()) { toast('Livreurs et zones enregistrés'); closeSheet(); render() }
}

/* ---------- clients ---------- */
function vClients() {
  var cl = clients(), a0 = startOfMonth(new Date(), 0);
  var withO = cl.filter(function (c) { return c.n > 0 }), rev = withO.reduce(function (s, c) { return s + c.spent }, 0), orders = withO.reduce(function (s, c) { return s + c.n }, 0);
  var h = '<div class="ph"><div><h1>Clients</h1><p>' + cl.length + ' client' + (cl.length > 1 ? 's' : '') + '</p></div><div class="acts"><button class="btn-o" data-a="csvC">' + ic('dl') + 'Export</button><button class="btn-p" data-a="newClient">' + ic('plus') + 'Ajouter un client</button></div></div>';
  h += '<div class="mini-k">' + mk('Clients', cl.length, 'users', 'c-o') + mk('Nouveaux ce mois', cl.filter(function (c) { return c.first >= a0 }).length, 'star', 'c-b') + mk('Fidèles (2+ commandes)', cl.filter(function (c) { return c.n >= 2 }).length, 'check', 'c-g') + '<div class="mk"><span class="kic c-p"><span>' + ic('money') + '</span></span><div><b>' + fk(orders ? rev / orders : 0) + '</b><small>Panier moyen (CFA)</small></div></div></div>';
  var CF = [['all', 'Tous'], ['vip', 'VIP'], ['fid', 'Fidèles'], ['new', 'Nouveaux'], ['blk', 'Bloqués']];
  h += '<div class="fbar"><div class="chips">' + CF.map(function (f) { return '<button class="chip' + (ST.cf === f[0] ? ' on' : '') + '" data-a="cf" data-v="' + f[0] + '">' + f[1] + '</button>' }).join('') + '</div><label class="sbox">' + ic('search') + '<input id="cq" type="search" placeholder="Nom, téléphone, ville…" value="' + esc(ST.cq) + '"></label></div>';
  h += '<div id="clist">' + clientList(cl) + '</div>';
  return h;
}
function ctags(c) { var a0 = startOfMonth(new Date(), 0), t = ''; if (c.tags.indexOf('VIP') > -1) t += '<span class="tag vip">VIP</span>'; if (c.tags.indexOf('Bloqué') > -1) t += '<span class="tag blk">Bloqué</span>'; if (c.n >= 2) t += '<span class="tag fid">Fidèle</span>'; if (c.first >= a0) t += '<span class="tag new">Nouveau</span>'; return '<span class="tags">' + t + '</span>' }
function clientList(cl) {
  cl = cl || clients(); var q = ST.cq.toLowerCase().trim(), a0 = startOfMonth(new Date(), 0);
  var list = cl.filter(function (c) {
    if (ST.cf === 'vip' && c.tags.indexOf('VIP') < 0) return false; if (ST.cf === 'blk' && c.tags.indexOf('Bloqué') < 0) return false; if (ST.cf === 'fid' && c.n < 2) return false; if (ST.cf === 'new' && c.first < a0) return false;
    if (q && [c.name, c.phone, c.city, c.email].join(' ').toLowerCase().indexOf(q) < 0) return false; return true;
  }).sort(function (a, b) { return (b.last || b.at || 0) - (a.last || a.at || 0) });
  if (!list.length) return '<div class="empty"><b>Aucun client</b><p>' + (cl.length ? 'Aucun résultat.' : 'Les clients sont ajoutés automatiquement à chaque commande.') + '</p></div>';
  var t = '<div class="card only-d" style="padding:6px 10px"><table class="tbl"><thead><tr><th>Client</th><th>Ville</th><th>Commandes</th><th>Dernière commande</th><th>Étiquettes</th><th class="num">Total dépensé</th></tr></thead><tbody>' + list.map(function (c) { return '<tr data-a="openClient" data-k="' + esc(c.key) + '"><td><div class="who">' + avatar(c.name) + '<div><b>' + esc(c.name) + '</b><small>' + esc(c.phone || c.email || '') + '</small></div></div></td><td>' + esc(c.city || '—') + '</td><td>' + c.n + '</td><td>' + (c.last ? ago(c.last) : '—') + '</td><td>' + ctags(c) + '</td><td class="num"><b>' + fmt(c.spent) + '</b></td></tr>' }).join('') + '</tbody></table></div>';
  var m = '<div class="card only-m" style="padding:4px 14px"><div class="rows">' + list.map(function (c) { return '<button class="row" data-a="openClient" data-k="' + esc(c.key) + '">' + avatar(c.name) + '<span class="rm"><b>' + esc(c.name) + '</b><small>' + esc(c.phone || '') + ' · ' + c.n + ' commande' + (c.n > 1 ? 's' : '') + '</small></span><span class="rr"><b>' + fk(c.spent) + '</b>' + ctags(c) + '</span></button>' }).join('') + '</div></div>';
  return t + m;
}
function openClient(k) {
  var c = k ? clientByKey(k) : null;
  if (k && !c) { toast('Client introuvable'); return }
  F = c ? { _type: 'client', key: c.key, name: c.name || '', phone: c.phone || '', email: c.email || '', city: c.city || '', address: c.address || '', note: c.note || '', tags: (c.tags || []).slice(), _c: c } : { _type: 'client', key: null, name: '', phone: '', email: '', city: 'Dakar', address: '', note: '', tags: [] };
  openSheet(c ? c.name : 'Nouveau client', c ? 'Enregistrer' : 'Ajouter');
}
function sbClient() {
  var c = F._c, wa = String(F.phone || '').replace(/\D/g, ''); if (wa.length === 9) wa = '221' + wa;
  var h = '';
  if (c) {
    var avg = c.n ? c.spent / c.n : 0; h += '<div class="fs" style="grid-template-columns:auto 1fr;align-items:center">' + avatar(c.name, 56) + '<div><b style="font-size:17px">' + esc(c.name) + '</b><br><small class="mut">Client depuis ' + (c.first ? fday(c.first) : '—') + '</small></div></div>'
      + '<div class="mini-k" style="grid-template-columns:repeat(3,minmax(0,1fr))">' + '<div class="mk" style="display:block"><b>' + c.n + '</b><small>Commandes</small></div><div class="mk" style="display:block"><b>' + fk(c.spent) + '</b><small>Dépensé</small></div><div class="mk" style="display:block"><b>' + fk(avg) + '</b><small>Panier moyen</small></div></div>'
      + (F.phone ? '<div class="links"><a class="btn-o" href="tel:' + esc(F.phone) + '">' + ic('phone') + 'Appeler</a>' + (wa ? '<a class="btn-o" target="_blank" rel="noopener noreferrer" href="https://wa.me/' + wa + '">' + ic('wa') + 'WhatsApp</a>' : '') + '<button class="btn-o" data-a="orderFor">' + ic('plus') + 'Nouvelle commande</button></div>' : '')
  }
  h += '<div class="fs"><h4>Coordonnées</h4><div class="f2"><label class="f"><span>Nom complet *</span><input class="in" data-f="name" value="' + esc(F.name) + '"></label><label class="f"><span>Téléphone</span><input class="in" type="tel" data-f="phone" value="' + esc(F.phone) + '"></label></div>'
    + '<div class="f2"><label class="f"><span>E-mail</span><input class="in" type="email" data-f="email" value="' + esc(F.email) + '"></label><label class="f"><span>Ville</span><input class="in" data-f="city" value="' + esc(F.city) + '"></label></div>'
    + '<label class="f"><span>Adresse</span><input class="in" data-f="address" value="' + esc(F.address) + '"></label></div>';
  h += '<div class="fs"><h4>Étiquettes</h4><div class="opts">' + ['VIP', 'Bloqué', 'Revendeur', 'À relancer'].map(function (t) { return '<button class="opt' + (F.tags.indexOf(t) > -1 ? ' on' : '') + '" data-a="ftag" data-v="' + t + '">' + t + '</button>' }).join('') + '</div><label class="f"><span>Note</span><textarea class="in" data-f="note" placeholder="Tailles, préférences, remarques…">' + esc(F.note) + '</textarea></label></div>';
  if (c && c.orders.length) h += '<div class="fs"><h4>Historique des commandes</h4><div class="rows">' + c.orders.map(function (o) { return '<button class="row" data-a="openOrder" data-no="' + esc(o.no) + '"><span class="rm"><b>' + esc(o.no) + '</b><small>' + fdate(o.at) + ' · ' + (o.lines || []).length + ' article(s)</small></span><span class="rr"><b>' + fmt(o.total) + '</b>' + sPill(o.status) + '</span></button>' }).join('') + '</div></div>';
  if (c && !c.auto) h += '<button class="btn-d" data-a="fdel">Supprimer la fiche client</button>';
  return h;
}
function saveClient() {
  if (!String(F.name).trim()) { toast('Le nom est obligatoire'); return }
  var nk = pkey(F.phone) || F.key || uid();
  var rec = { key: nk, name: F.name.trim(), phone: F.phone.trim(), email: F.email.trim(), city: F.city.trim(), address: F.address.trim(), note: F.note, tags: F.tags, at: (F._c && F._c.at) || Date.now() };
  DB.customers = DB.customers.filter(function (x) { return x.key !== F.key && x.key !== nk }); DB.customers.push(rec);
  if (save()) { toast('Client enregistré'); closeSheet(); render() }
}

/* ---------- réglages ---------- */
function vSettings() {
  var S = ST.sd || (ST.sd = clone(DB.settings));
  var inp = function (k, l, ph, t) { return '<label class="f"><span>' + l + '</span><input class="in" data-s="' + k + '" type="' + (t || 'text') + '" value="' + esc(S[k] == null ? '' : S[k]) + '" placeholder="' + esc(ph || '') + '"></label>' };
  var h = '<div class="ph"><div><h1>Réglages</h1><p>Personnalise la boutique et gère tes données</p></div></div><div class="set-g"><div style="display:grid;gap:16px">';
  h += '<div class="card"><div class="card-h"><h3>Boutique</h3></div><div style="display:grid;gap:12px">'
    + '<div class="sw-row"><div>Barre d\'annonce<small>Bandeau en haut du site</small></div><button class="tg' + (S.announceOn !== false ? ' on' : '') + '" data-a="stog" data-k="announceOn" role="switch" aria-checked="' + (S.announceOn !== false) + '" aria-label="Barre d\'annonce"></button></div>'
    + inp('announce', 'Texte de l\'annonce', 'Vide = texte automatique avec la remise')
    + '<label class="f"><span>Remise sur tout le site (%)</span><input class="in" type="number" min="0" max="90" data-s="discount" data-num="1" value="' + (+S.discount || 0) + '"></label>'
    + inp('heroTitle', 'Titre de la page d\'accueil') + '<label class="f"><span>Texte de la page d\'accueil</span><textarea class="in" data-s="heroText">' + esc(S.heroText) + '</textarea></label>' + inp('promoText', 'Texte du bandeau promo')
    + '<label class="f"><span>Seuil d\'alerte de stock faible</span><input class="in" type="number" min="0" data-s="lowStock" data-num="1" value="' + (+S.lowStock || 0) + '"></label></div></div>';
  h += '<div class="card"><div class="card-h"><h3>Moyens de paiement</h3></div><div style="display:grid;gap:10px">' + PAYS.map(function (m) { var on = (S.pays || []).indexOf(m) > -1; return '<div class="sw-row"><div>' + esc(m) + '</div><button class="tg' + (on ? ' on' : '') + '" data-a="spay" data-v="' + esc(m) + '" role="switch" aria-checked="' + on + '" aria-label="' + esc(m) + '"></button></div>' }).join('') + '</div></div>';
  h += '</div><div style="display:grid;gap:16px">';
  h += '<div class="card"><div class="card-h"><h3>Contact & réseaux</h3></div><div style="display:grid;gap:12px">' + inp('email', 'E-mail', '', 'email') + inp('phone', 'Téléphone') + inp('address', 'Adresse') + inp('whatsapp', 'Numéro WhatsApp', '221XXXXXXXXX') + inp('instagram', 'Lien Instagram', 'https://instagram.com/…', 'url') + inp('tiktok', 'Lien TikTok', 'https://tiktok.com/@…', 'url') + '</div></div>';
  h += '<div class="card"><div class="card-h"><h3>Publicités</h3><button class="btn-o" data-a="newAd">' + ic('plus') + 'Ajouter</button></div>' + (DB.ads.length ? '<div class="rows">' + DB.ads.map(function (a) { return '<div class="row">' + thumb(a.img) + '<button class="rm" data-a="editAd" data-id="' + esc(a.id) + '" style="text-align:left"><b>' + esc(a.title || '(sans titre)') + '</b><small>' + PLACE[a.place] + '</small></button><span class="rr"><button class="tg' + (a.on !== false ? ' on' : '') + '" data-a="togAd" data-id="' + esc(a.id) + '" role="switch" aria-checked="' + (a.on !== false) + '" aria-label="Active"></button></span></div>' }).join('') + '</div>' : '<p class="mut" style="margin:0">Carrousel, bannière ou pop-up sur la page d\'accueil.</p>') + '</div>';
  h += '<div class="card"><div class="card-h"><h3>Données & sécurité</h3></div><div style="display:grid;gap:10px">'
    + '<div class="links"><button class="btn-o" data-a="exportJson">' + ic('dl') + 'Sauvegarder (JSON)</button><button class="btn-o" data-a="importJson">' + ic('up') + 'Restaurer</button><button class="btn-o" data-a="csv">' + ic('dl') + 'Commandes (CSV)</button></div>'
    + '<div class="links"><button class="btn-o" data-a="demo">Générer des données de démo</button>' + (DB.orders.some(function (o) { return o.demo }) ? '<button class="btn-o red" data-a="undemo">Supprimer la démo</button>' : '') + '<button class="btn-o" data-a="resetCat">Réimporter le catalogue</button></div>'
    + '<div class="links"><button class="btn-o" data-a="chgCode">Changer le code d\'accès</button><button class="btn-o red" data-a="logout">Se déconnecter</button></div>'
    + '<p class="hint">Les données sont enregistrées dans ce navigateur. Fais une sauvegarde régulière. Le code protège l\'accès à cet écran mais ne remplace pas une vraie authentification serveur.</p></div></div>';
  h += '</div></div><div class="sticky-save"><button class="btn-p" data-a="saveSet">Enregistrer les réglages</button></div>';
  return h;
}
function saveSet() {
  var S = ST.sd; if (!S) return; S.discount = Math.min(90, Math.max(0, Math.round(+S.discount || 0)));
  ['instagram', 'tiktok'].forEach(function (k) { if (S[k] && !/^https:\/\//.test(S[k])) S[k] = 'https://' + String(S[k]).replace(/^https?:\/\//, '') });
  if (!(S.pays || []).length) { toast('Garde au moins un moyen de paiement'); return }
  DB.settings = Object.assign(DB.settings, clone(S), { zones: DB.settings.zones, drivers: DB.settings.drivers, seeded: DB.settings.seeded }); ST.sd = null;
  if (save()) { toast('Réglages enregistrés — visibles sur la boutique'); render() }
}
function editAd(id) {
  var a = id ? DB.ads.filter(function (x) { return x.id === id })[0] : null;
  F = a ? clone(a) : { id: null, place: 'hero', img: '', title: '', text: '', cta: '', link: '#boutique', on: true }; F._type = 'ad';
  openSheet(a ? 'Modifier la publicité' : 'Nouvelle publicité', a ? 'Enregistrer' : 'Ajouter');
}
function sbAd() {
  var links = [['#boutique', 'Toute la boutique'], ['#packs', 'Packs & combos']].concat(Object.keys(CATS).map(function (k) { return ['#' + k, CATS[k]] })).concat(Object.keys(STY).map(function (k) { return ['#style-' + k, 'Style ' + STY[k][0]] }));
  var h = '<div class="fs"><h4>Emplacement</h4><div class="opts">' + Object.keys(PLACE).map(function (k) { return '<button class="opt' + (F.place === k ? ' on' : '') + '" data-a="adPlace" data-v="' + k + '">' + PLACE[k] + '</button>' }).join('') + '</div></div>';
  h += '<div class="fs"><h4>Image *</h4><div class="imgs">' + (F.img ? '<div class="im" style="aspect-ratio:16/10"><img src="' + imgSrc(F.img) + '" alt=""><button data-a="adImgDel" aria-label="Retirer">' + ic('x') + '</button></div>' : '<button class="add" style="aspect-ratio:16/10" data-a="adImgAdd">' + ic('img') + 'Ajouter une image</button>') + '</div></div>';
  h += '<div class="fs"><h4>Texte</h4><label class="f"><span>Titre</span><input class="in" data-f="title" value="' + esc(F.title) + '"></label><label class="f"><span>Texte</span><input class="in" data-f="text" value="' + esc(F.text) + '"></label><div class="f2"><label class="f"><span>Bouton</span><input class="in" data-f="cta" value="' + esc(F.cta) + '" placeholder="Ex : Découvrir"></label><label class="f"><span>Lien</span><select class="in" data-f="link">' + links.map(function (l) { return '<option value="' + l[0] + '"' + (F.link === l[0] ? ' selected' : '') + '>' + esc(l[1]) + '</option>' }).join('') + '</select></label></div></div>';
  h += '<div class="fs"><div class="sw-row"><div>Active</div><button class="tg' + (F.on !== false ? ' on' : '') + '" data-a="ftog" data-k="on" role="switch" aria-checked="' + (F.on !== false) + '" aria-label="Active"></button></div></div>';
  if (F.id) h += '<button class="btn-d" data-a="fdel">Supprimer la publicité</button>';
  return h;
}
function saveAd() {
  if (!F.img) { toast('Ajoute une image'); return }
  var a = clone(F); delete a._type;
  if (!a.id) { a.id = uid(); a.ord = DB.ads.length; DB.ads.push(a) } else { var i = DB.ads.findIndex(function (x) { return x.id === a.id }); DB.ads[i] = a }
  if (save()) { toast('Publicité enregistrée'); closeSheet(); render() }
}

/* ================= PANNEAU ================= */
var _sheetRet = null;
function openSheet(title, saveLabel) {
  _sheetRet = document.activeElement;
  $('#sh-t').textContent = title;
  var sv = $('#sh-save'); sv.textContent = saveLabel || 'Enregistrer'; sv.hidden = false;
  renderSheet(true);
  var sh = $('#sheet'); sh.hidden = false; sh.classList.add('on'); $('#ov').classList.add('on'); document.body.style.overflow = 'hidden';
  var app = $('#app'); if (app) { app.setAttribute('aria-hidden', 'true'); app.inert = true }
  setTimeout(function () { var f = $('#sh-b input:not([type=checkbox]),#sh-b textarea') || $('.sh-x', sh); if (f) f.focus() }, 120);
}
function renderSheet(top) {
  var b = $('#sh-b'), y = b.scrollTop;
  b.innerHTML = ({ order: sbOrder, neworder: sbNewOrder, prod: sbProd, pack: sbPack, client: sbClient, logi: sbLogi, ad: sbAd }[F._type])();
  b.scrollTop = top ? 0 : y;
}
function closeSheet() {
  F = null; var sh = $('#sheet'); sh.classList.remove('on'); sh.hidden = true; $('#ov').classList.remove('on'); document.body.style.overflow = '';
  var app = $('#app'); if (app) { app.removeAttribute('aria-hidden'); app.inert = false }
  if (_sheetRet && _sheetRet.focus) _sheetRet.focus();
}
function setPath(o, path, v) { var p = path.split('.'), x = o; for (var i = 0; i < p.length - 1; i++)x = x[p[i]]; x[p[p.length - 1]] = v }

/* ================= IMAGES ================= */
function shrink(file, max) {
  return new Promise(function (res, rej) {
    var r = new FileReader(); r.onerror = rej; r.onload = function () {
      var im = new Image(); im.onerror = rej; im.onload = function () {
        var s = Math.min(1, max / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s);
        var g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height);
        var webp = c.toDataURL('image/webp', 0.82);
        res(webp.indexOf('data:image/webp') === 0 ? webp : c.toDataURL('image/jpeg', 0.82));
      }; im.src = r.result
    }; r.readAsDataURL(file);
  });
}
function pickImage(multi, cb) {
  var f = $('#file'); f.multiple = !!multi; f.value = '';
  f.onchange = function () {
    var files = Array.prototype.slice.call(f.files || []); if (!files.length) return; toast('Traitement de ' + files.length + ' photo(s)…');
    var ids = [];
    (function next() {
      if (!files.length) { cb(ids); return }
      shrink(files.shift(), 1200).then(function (d) { var id = uid(); try { localStorage.setItem('leyti-img-' + id, d); ids.push(id) } catch { toast('Stockage plein : photo non ajoutée') } next() }, function () { toast('Image illisible'); next() });
    })();
  };
  f.click();
}

/* ================= DÉMO ================= */
function genDemo() {
  var FN = ['Awa', 'Moussa', 'Fatou', 'Cheikh', 'Aminata', 'Ibrahima', 'Mariama', 'Ousmane', 'Khady', 'Mamadou', 'Ndeye', 'Abdoulaye', 'Seynabou', 'Pape', 'Rokhaya', 'Babacar', 'Adja', 'Modou', 'Coumba', 'El Hadji', 'Astou', 'Serigne', 'Dieynaba', 'Alioune', 'Bineta', 'Lamine', 'Yacine', 'Malick'];
  var LN = ['Diop', 'Ndiaye', 'Sow', 'Fall', 'Ba', 'Sarr', 'Diallo', 'Gueye', 'Faye', 'Cissé', 'Mbaye', 'Kane', 'Thiam', 'Diouf', 'Seck', 'Niang', 'Camara', 'Lo', 'Sy', 'Touré', 'Wade', 'Mbengue'];
  var AD = [['Plateau', 'Dakar', 'z1'], ['Almadies', 'Dakar', 'z1'], ['Mermoz', 'Dakar', 'z1'], ['Sacré-Cœur', 'Dakar', 'z1'], ['Point E', 'Dakar', 'z1'], ['Parcelles Assainies', 'Dakar', 'z2'], ['Pikine', 'Dakar', 'z2'], ['Guédiawaye', 'Dakar', 'z2'], ['Rufisque', 'Dakar', 'z2'], ['Keur Massar', 'Dakar', 'z2'], ['Centre-ville', 'Thiès', 'z3'], ['Saly', 'Mbour', 'z3'], ['Sor', 'Saint-Louis', 'z4'], ['Médina', 'Kaolack', 'z4']];
  var r = function (n) { return Math.floor(Math.random() * n) }, pick = function (a) { return a[r(a.length)] };
  if (!(DB.settings.drivers || []).length) DB.settings.drivers = [{ id: 'd1', name: 'Abdou Seck (moto)', phone: '77 123 45 67', demo: true }, { id: 'd2', name: 'Lamine Diatta', phone: '78 234 56 78', demo: true }, { id: 'd3', name: 'Saliou Mbacké', phone: '76 345 67 89', demo: true }];
  var zones = DB.settings.zones || [];
  var people = []; for (var i = 0; i < 46; i++) { var a = pick(AD); people.push({ name: pick(FN) + ' ' + pick(LN), phone: '7' + pick(['7', '8', '6', '0']) + ' ' + (100 + r(900)) + ' ' + (10 + r(90)) + ' ' + (10 + r(90)), addr: a }) }
  var ps = DB.products.filter(function (p) { return p.visible !== false }); if (!ps.length) { toast('Aucun produit'); return }
  var now = Date.now(), N = 170, dp = +DB.settings.discount || 0;
  for (var k = 0; k < N; k++) {
    var age = Math.pow(Math.random(), 1.35) * 178 * 864e5, at = now - age, days = age / 864e5, c = people[Math.floor(Math.pow(Math.random(), 1.6) * people.length)];
    var lines = [], nl = 1 + (Math.random() < .35 ? 1 : 0) + (Math.random() < .12 ? 1 : 0);
    for (var j = 0; j < nl; j++) { var p = pick(ps), sz = sizesOf(p); lines.push({ n: p.n, s: pick(sz), q: Math.random() < .15 ? 2 : 1, pr: +p.p, id: p.id }) }
    var sub = lines.reduce(function (s, l) { return s + l.pr * l.q }, 0), z = zones.filter(function (x) { return x.id === c.addr[2] })[0] || zones[0] || { id: '', fee: 0 };
    var st, sh;
    if (days > 9) { st = Math.random() < .07 ? 'annulee' : 'livree' } else if (days > 4) { st = pick(['livree', 'livree', 'expediee', 'confirmee']) } else if (days > 1.5) { st = pick(['expediee', 'confirmee', 'confirmee', 'nouvelle']) } else st = pick(['nouvelle', 'nouvelle', 'confirmee']);
    sh = st === 'livree' ? 'livree' : st === 'expediee' ? 'route' : st === 'confirmee' ? pick(['attente', 'preparation']) : 'attente';
    if (st === 'livree' && Math.random() < .04) sh = 'echec';
    var hist = [{ st: 'attente', at: at }]; if (SHIP_ORD.indexOf(sh) >= 1 || sh === 'echec') hist.push({ st: 'preparation', at: at + 3 * 36e5 }); if (SHIP_ORD.indexOf(sh) >= 2 || sh === 'echec') hist.push({ st: 'route', at: at + 20 * 36e5 }); if (sh === 'livree' || sh === 'echec') hist.push({ st: sh, at: at + 30 * 36e5 });
    if (sh === 'echec') st = 'expediee';
    var pay = pick(DB.settings.pays || PAYS), no; do { no = 'LY-' + (100000 + r(899999)) } while (order(no));
    DB.orders.push({
      no: no, name: c.name, phone: c.phone, address: c.addr[0], city: c.addr[1], pay: pay, lines: lines, sub: sub, disc: sub * dp / 100, discp: dp, total: sub * (100 - dp) / 100, status: st, paid: st === 'livree' || (pay !== 'À la livraison' && st !== 'nouvelle'), at: Math.round(at), seen: st !== 'nouvelle', demo: true, stockDone: false,
      ship: { st: sh, zone: z.id, fee: z.fee || 0, driver: sh === 'attente' ? '' : pick(DB.settings.drivers).id, eta: '', track: '', hist: hist }
    });
  }
  var vip = people.slice(0, 3); vip.forEach(function (p, i) { DB.customers.push({ key: pkey(p.phone), name: p.name, phone: p.phone, email: '', city: p.addr[1], address: p.addr[0], note: i === 0 ? 'Aime les coupes amples, taille L.' : '', tags: i < 2 ? ['VIP'] : ['À relancer'], at: now - 150 * 864e5, demo: true }) });
  if (save()) { toast(N + ' commandes de démonstration générées'); render() }
}
function undemo() {
  DB.orders = DB.orders.filter(function (o) { return !o.demo }); DB.customers = DB.customers.filter(function (c) { return !c.demo });
  DB.settings.drivers = (DB.settings.drivers || []).filter(function (d) { return !d.demo }); ST.sd = null;
  if (save()) { toast('Données de démonstration supprimées'); render() }
}

/* ================= EXPORTS ================= */
function download(name, data, type) { var b = new Blob([data], { type: type }), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove() }, 500) }
function csvq(v) { return '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"' }
function exportCsv() {
  if (!DB.orders.length) { toast('Aucune commande à exporter'); return }
  var rows = [['N°', 'Date', 'Client', 'Téléphone', 'Adresse', 'Ville', 'Articles', 'Sous-total', 'Remise', 'Total', 'Livraison', 'Paiement', 'Payée', 'Statut', 'Statut livraison', 'Livreur']];
  DB.orders.slice().sort(function (a, b) { return b.at - a.at }).forEach(function (o) { var s = shipOf(o), d = driverOf(s.driver); rows.push([o.no, new Date(o.at).toLocaleString('fr-FR'), o.name, o.phone, o.address, o.city, (o.lines || []).map(function (l) { return l.q + 'x ' + l.n + (l.s ? ' (' + l.s + ')' : '') }).join(' | '), Math.round(o.sub), Math.round(o.disc || 0), Math.round(o.total), s.fee || 0, o.pay, o.paid ? 'oui' : 'non', (STAT[o.status] || [o.status])[0], SHIP[s.st][0], d ? d.name : '']) });
  download('commandes-leyti-' + new Date().toISOString().slice(0, 10) + '.csv', '\ufeff' + rows.map(function (r) { return r.map(csvq).join(';') }).join('\n'), 'text/csv;charset=utf-8');
}
function exportClients() {
  var cl = clients(); if (!cl.length) { toast('Aucun client'); return }
  var rows = [['Nom', 'Téléphone', 'E-mail', 'Ville', 'Adresse', 'Commandes', 'Total dépensé', 'Dernière commande', 'Étiquettes', 'Note']];
  cl.forEach(function (c) { rows.push([c.name, c.phone, c.email, c.city, c.address, c.n, Math.round(c.spent), c.last ? new Date(c.last).toLocaleDateString('fr-FR') : '', c.tags.join(', '), c.note || '']) });
  download('clients-leyti.csv', '\ufeff' + rows.map(function (r) { return r.map(csvq).join(';') }).join('\n'), 'text/csv;charset=utf-8');
}
function exportJson() {
  var imgs = {}; for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (k.indexOf('leyti-img-') === 0) imgs[k.slice(10)] = localStorage.getItem(k) }
  download('sauvegarde-leyti-' + new Date().toISOString().slice(0, 10) + '.json', JSON.stringify({ app: 'leyti-admin', v: 1, at: Date.now(), db: DB, imgs: imgs }), 'application/json');
}
function importJson() {
  var f = $('#jfile'); f.value = ''; f.onchange = function () {
    var file = f.files[0]; if (!file) return; var r = new FileReader(); r.onload = function () {
      try {
        var d = JSON.parse(r.result); if (!d || d.app !== 'leyti-admin' || !d.db || !Array.isArray(d.db.products) || !Array.isArray(d.db.orders)) throw 0;
        if (!confirm('Remplacer toutes les données actuelles par cette sauvegarde ?')) return;
        Object.keys(d.imgs || {}).forEach(function (k) { if (/^[a-z0-9]{10,40}$/i.test(k) && typeof d.imgs[k] === 'string' && /^data:image\/(jpeg|png|webp);base64,/i.test(d.imgs[k])) { try { localStorage.setItem('leyti-img-' + k, d.imgs[k]) } catch { } } });
        dataStore.set(K, d.db); load(); ST.sd = null; render(); toast('Sauvegarde restaurée');
      } catch { toast('Fichier de sauvegarde invalide') }
    }; r.readAsText(file)
  }; f.click();
}

/* ================= RECHERCHE & POPUPS ================= */
function closePops() { ['#gres', '#bellp', '#menup'].forEach(function (s) { $(s).hidden = true }) }
function gsearch(v) {
  var q = v.toLowerCase().trim(), box = $('#gres');
  if (!q) { box.hidden = true; return }
  var os = DB.orders.filter(function (o) { return [o.no, o.name, o.phone].join(' ').toLowerCase().indexOf(q) > -1 }).slice(0, 5);
  var cs = clients().filter(function (c) { return [c.name, c.phone, c.email].join(' ').toLowerCase().indexOf(q) > -1 }).slice(0, 5);
  var ps = DB.products.filter(function (p) { return p.n.toLowerCase().indexOf(q) > -1 }).slice(0, 5);
  var h = '';
  if (os.length) h += '<h4>Commandes</h4>' + os.map(function (o) { return '<button class="pl" data-a="openOrder" data-no="' + esc(o.no) + '">' + avatar(o.name) + '<span><b>' + esc(o.no) + '</b><small>' + esc(o.name) + '</small></span><span class="r">' + fmt(o.total) + '</span></button>' }).join('');
  if (cs.length) h += '<h4>Clients</h4>' + cs.map(function (c) { return '<button class="pl" data-a="openClient" data-k="' + esc(c.key) + '">' + avatar(c.name) + '<span><b>' + esc(c.name) + '</b><small>' + esc(c.phone || '') + '</small></span></button>' }).join('');
  if (ps.length) h += '<h4>Produits</h4>' + ps.map(function (p) { return '<button class="pl" data-a="editProd" data-id="' + p.id + '">' + thumb((p.imgs || [])[0]) + '<span><b>' + esc(p.n) + '</b><small>' + fmt(p.p) + '</small></span></button>' }).join('');
  box.innerHTML = h || '<div class="none">Aucun résultat pour « ' + esc(v) + ' »</div>'; box.hidden = false; $('#bellp').hidden = true; $('#menup').hidden = true;
}
function bell() {
  var p = $('#bellp'); if (!p.hidden) { p.hidden = true; return } closePops();
  var no = newOrders().sort(function (a, b) { return b.at - a.at }), ls = lowStock();
  var h = '<h4>Nouvelles commandes (' + no.length + ')</h4>' + (no.length ? no.slice(0, 6).map(function (o) { return '<button class="pl" data-a="openOrder" data-no="' + esc(o.no) + '">' + avatar(o.name) + '<span><b>' + esc(o.name) + '</b><small>' + esc(o.no) + ' · ' + ago(o.at) + '</small></span><span class="r">' + fk(o.total) + '</span></button>' }).join('') : '<div class="none">Rien de nouveau</div>');
  if (ls.length) h += '<h4>Stock faible (' + ls.length + ')</h4>' + ls.slice(0, 5).map(function (x) { return '<button class="pl" data-a="editProd" data-id="' + x.id + '">' + thumb((x.imgs || [])[0]) + '<span><b>' + esc(x.n) + '</b><small>' + (x.stock ? x.stock + ' restant(s)' : 'Épuisé') + '</small></span></button>' }).join('');
  p.innerHTML = h; p.hidden = false;
}

/* ================= ÉVÉNEMENTS ================= */
document.addEventListener('click', function (e) {
  var ext = e.target.closest('a[href^="index.html"]'); if (ext && !ext.target) { e.preventDefault(); goExt(ext.getAttribute('href')); return }
  var g = e.target.closest('[data-go]'); if (g) { e.preventDefault(); closePops(); go(g.getAttribute('data-go')); window.scrollTo({ top: 0, behavior: 'smooth' }); return }
  var t = e.target.closest('[data-a]');
  if (!e.target.closest('.pop') && !e.target.closest('.search') && !(t && (t.dataset.a === 'bell' || t.dataset.a === 'menu'))) closePops();
  if (!t) return;
  var a = t.dataset.a, d = t.dataset;
  if (t.tagName === 'INPUT' && t.type === 'checkbox') { /* cases à cocher */
    if (a === 'pkItem') { var id = +d.id, i = F.items.indexOf(id); if (t.checked && i < 0) F.items.push(id); if (!t.checked && i > -1) F.items.splice(i, 1); renderSheet() }
    return;
  }
  e.preventDefault();
  var inPop = !!t.closest('.pop'); if (inPop) closePops();
  switch (a) {
    case 'bell': bell(); break;
    case 'menu': var m = $('#menup'); var was = m.hidden; closePops(); m.hidden = !was; break;
    case 'logout': sessionStorage.removeItem(SK); location.href = 'index.html'; break;
    case 'newProd': editProd(null); break;
    case 'editProd': editProd(+d.id); break;
    case 'togProd': var p = prod(d.id); if (p) { p.visible = p.visible === false; save(); toast(p.visible ? 'Produit visible sur la boutique' : 'Produit masqué'); refreshList() } break;
    case 'newPack': editPack(null); break;
    case 'editPack': editPack(+d.id); break;
    case 'togPack': var k = pack(d.id); if (k) { k.visible = k.visible === false; save(); render() } break;
    case 'openOrder': if (F) closeSheet(); openOrder(d.no); break;
    case 'newOrder': newOrder(); break;
    case 'openClient': if (F) closeSheet(); openClient(d.k); break;
    case 'newClient': openClient(null); break;
    case 'orderFor': var c = F; closeSheet(); newOrder({ name: c.name, phone: c.phone, address: c.address, city: c.city }); break;
    case 'shipNext': shipNext(d.no); break;
    case 'logi': openLogi(); break;
    case 'cmode': ST.cmode = d.v; ST.cact = -1; render(); break;
    case 'cpt': ST.cact = +d.i; render(); break;
    case 'of': ST.of = d.v; render(); break;
    case 'pt': ST.pt = d.v; render(); break;
    case 'pf': ST.pf = d.v; render(); break;
    case 'cf': ST.cf = d.v; render(); break;
    case 'lf': ST.lf = d.v; render(); break;
    case 'csv': exportCsv(); break;
    case 'csvC': exportClients(); break;
    case 'demo': if (DB.orders.some(function (o) { return o.demo }) && !confirm('Des données de démo existent déjà. En ajouter d\'autres ?')) break; genDemo(); break;
    case 'undemo': if (confirm('Supprimer toutes les commandes et clients de démonstration ?')) undemo(); break;
    case 'resetCat': if (confirm('Remplacer tous les produits et packs par le catalogue d\'origine de la boutique ? Tes modifications de produits seront perdues.')) { seedCatalog(); render() } break;
    case 'exportJson': exportJson(); break;
    case 'importJson': importJson(); break;
    case 'chgCode': var c1 = prompt('Nouveau code d\'accès (8 caractères minimum)'); if (c1 == null) break; c1 = c1.trim(); if (c1.length < 8) { toast('8 caractères minimum requis'); break } if ((prompt('Confirme le nouveau code') || '').trim() !== c1) { toast('Les codes ne correspondent pas'); break } pbkdf2Hash(c1).then(function (h) { setStore(CK, h); toast('Code d\'accès modifié') }); break;
    case 'stog': ST.sd[d.k] = ST.sd[d.k] === false; t.classList.toggle('on'); t.setAttribute('aria-checked', ST.sd[d.k] !== false); break;
    case 'spay': var L = ST.sd.pays = (ST.sd.pays || []).slice(), pi = L.indexOf(d.v); if (pi > -1) L.splice(pi, 1); else L.push(d.v); ST.sd.pays = PAYS.filter(function (x) { return L.indexOf(x) > -1 }); t.classList.toggle('on'); break;
    case 'saveSet': saveSet(); break;
    case 'newAd': editAd(null); break;
    case 'editAd': editAd(d.id); break;
    case 'togAd': var ad = DB.ads.filter(function (x) { return x.id === d.id })[0]; if (ad) { ad.on = ad.on === false; save(); render() } break;
    /* panneau */
    case 'sclose': closeSheet(); break;
    case 'ssave': if (!F) break; ({ order: saveOrder, neworder: saveNewOrder, prod: saveProd, pack: savePack, client: saveClient, logi: saveLogi, ad: saveAd }[F._type])(); break;
    case 'ftog': var cur = (d.k === 'visible' || d.k === 'on') ? F[d.k] !== false : !!F[d.k]; F[d.k] = !cur; renderSheet(); break;
    case 'fstat': F.status = d.v; renderSheet(); break;
    case 'fship': F.ship.st = d.v; renderSheet(); break;
    case 'fpaid': F.paid = !F.paid; renderSheet(); break;
    case 'fsty': F.s = F.s || []; var si = F.s.indexOf(d.v); if (si > -1) F.s.splice(si, 1); else F.s.push(d.v); renderSheet(); break;
    case 'fcol': F.o = F.o || []; var ci = F.o.indexOf(d.v); if (ci > -1) F.o.splice(ci, 1); else F.o.push(d.v); renderSheet(); break;
    case 'ftag': var ti = F.tags.indexOf(d.v); if (ti > -1) F.tags.splice(ti, 1); else F.tags.push(d.v); renderSheet(); break;
    case 'imgAdd': pickImage(true, function (ids) { if (!F) return; F.imgs = F.imgs.concat(ids); renderSheet() }); break;
    case 'imgDel': F.imgs.splice(+d.i, 1); renderSheet(); break;
    case 'imgFirst': var mv = F.imgs.splice(+d.i, 1)[0]; F.imgs.unshift(mv); renderSheet(); break;
    case 'pimgAdd': pickImage(false, function (ids) { if (F && ids[0]) { F.img = ids[0]; renderSheet() } }); break;
    case 'pimgDel': F.img = ''; renderSheet(); break;
    case 'adImgAdd': pickImage(false, function (ids) { if (F && ids[0]) { F.img = ids[0]; renderSheet() } }); break;
    case 'adImgDel': F.img = ''; renderSheet(); break;
    case 'adPlace': F.place = d.v; renderSheet(); break;
    case 'dupProd': var cp = clone(F); cp.id = null; cp.n = cp.n + ' (copie)'; F = cp; $('#sh-t').textContent = 'Nouveau produit'; $('#sh-save').textContent = 'Ajouter'; renderSheet(true); toast('Copie prête : modifie puis ajoute'); break;
    case 'olAdd': var op = prod(F._p); if (!op) { toast('Choisis un produit'); break } var sz = F._s || sizesOf(op)[0], q = Math.max(1, +F._q || 1), ex = F.lines.filter(function (l) { return l.id === op.id && l.s === sz })[0]; if (ex) ex.q += q; else F.lines.push({ id: op.id, n: op.n, s: sz, q: q, pr: +op.p }); F._p = ''; F._s = ''; F._q = 1; renderSheet(); break;
    case 'olDel': F.lines.splice(+d.i, 1); renderSheet(); break;
    case 'dAdd': F.drivers.push({ id: 'd' + Date.now().toString(36), name: '', phone: '' }); renderSheet(); break;
    case 'dDel': F.drivers.splice(+d.i, 1); renderSheet(); break;
    case 'zAdd': F.zones.push({ id: 'z' + Date.now().toString(36), name: '', fee: 2000, delay: '48 h' }); renderSheet(); break;
    case 'zDel': F.zones.splice(+d.i, 1); renderSheet(); break;
    case 'fdel': delCurrent(); break;
  }
});
function delCurrent() {
  var ty = F._type, msg = { order: 'Supprimer définitivement cette commande ?', prod: 'Supprimer ce produit de la boutique ?', pack: 'Supprimer ce pack ?', client: 'Supprimer cette fiche client ? (les commandes sont conservées)', ad: 'Supprimer cette publicité ?' }[ty];
  if (!confirm(msg)) return;
  if (ty === 'order') { var o = order(F._orig); if (o && o.stockDone) stockApply(o, -1); DB.orders = DB.orders.filter(function (x) { return x.no !== F._orig }) }
  if (ty === 'prod') { DB.products = DB.products.filter(function (x) { return +x.id !== +F.id }); DB.packs.forEach(function (k) { k.items = (k.items || []).filter(function (i) { return +i !== +F.id }) }) }
  if (ty === 'pack') DB.packs = DB.packs.filter(function (x) { return +x.id !== +F.id });
  if (ty === 'client') DB.customers = DB.customers.filter(function (x) { return x.key !== F.key });
  if (ty === 'ad') DB.ads = DB.ads.filter(function (x) { return x.id !== F.id });
  if (save()) { toast('Supprimé'); closeSheet(); render() }
}
function refreshList() { var el = $('#plist'); if (el && ST.tab === 'produits') el.innerHTML = prodGrid(); else render() }

document.addEventListener('input', function (e) {
  var t = e.target;
  if (t.id === 'gq') { gsearch(t.value); return }
  if (t.id === 'oq') { ST.oq = t.value; $('#olist').innerHTML = orderListHtml(orderFilter()); return }
  if (t.id === 'pq') { ST.pq = t.value; $('#plist').innerHTML = prodGrid(); return }
  if (t.id === 'cq') { ST.cq = t.value; $('#clist').innerHTML = clientList(); return }
  if (t.id === 'lq') { ST.lq = t.value; $('#dlist').innerHTML = delivList(); return }
  if (t.dataset.s && ST.sd) { ST.sd[t.dataset.s] = t.dataset.num ? +t.value : t.value; return }
  if (t.dataset.f && F) {
    var v = t.dataset.num ? (t.value === '' ? '' : +t.value) : t.value; setPath(F, t.dataset.f, v);
    if (t.dataset.f === 'ship.zone') { var z = (DB.settings.zones || []).filter(function (x) { return x.id === v })[0]; if (z) F.ship.fee = z.fee }
    if (t.dataset.f === '_p') F._s = '';
    if (t.dataset.rr && (t.tagName === 'SELECT' || t.dataset.keep || t.dataset.f === '_off')) {
      var keep = t.dataset.keep ? t.dataset.f : null, pos = t.selectionStart; renderSheet();
      if (keep) { var n = $('[data-f="' + keep + '"]', $('#sh-b')); if (n) { n.focus(); try { n.setSelectionRange(pos, pos) } catch { } } }
    }
  }
});
document.addEventListener('change', function (e) {
  var t = e.target;
  if (t.id === 'cmetric') { ST.cmetric = t.value; render() }
  if (t.id === 'pcat') { ST.pcat = t.value; $('#plist').innerHTML = prodGrid() }
  if (t.tagName === 'SELECT' && t.dataset.f && F && !t.dataset.rr) { setPath(F, t.dataset.f, t.value) }
});
document.addEventListener('keydown', function (e) {
  if (e.key === 'Escape') { if (F) closeSheet(); closePops() }
  if (e.key === 'Enter' && e.target.id === 'gq') { var b = $('#gres .pl'); if (b) b.click() }
});

document.addEventListener('mousemove', function (e) {
  if (window.innerWidth < 1024 || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var c = e.target.closest('.kpi, .pc');
  if (!c) return;
  var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
  c.style.transform = 'perspective(800px) rotateX(' + (-py * 7).toFixed(2) + 'deg) rotateY(' + (px * 8).toFixed(2) + 'deg) translateY(-2px)';
}, { passive: true });
document.addEventListener('mouseout', function (e) {
  var c = e.target.closest('.kpi, .pc');
  if (c && (!e.relatedTarget || !c.contains(e.relatedTarget))) c.style.transform = '';
});

boot();
