import { BRAND } from '../data/brand.js';
import { CATS } from '../core/store.js';
import { qs, qsa } from '../core/escape.js';
import { closeCart, setBgInert } from '../features/cart.js';
import { pageShop, pageProduct, pagePack, pageCollections } from '../features/shop.js';
import { pageCheckout, pageInfo } from '../features/checkout.js';
import { refreshAnimations } from '../features/animations.js';

const COL_STYLES = {
  trajectoire: 'classique',
  'horizon-26': 'casual',
  cineraria: 'ceremonie',
  'mbekk-mi': 'soiree'
};

let menuReturnEl = null;

/**
 * Ouvre ou ferme le tiroir menu mobile.
 * @param {boolean} open
 */
export function setMenu(open) {
  const md = qs('#menuDrawer');
  const bm = qs('#btnMenu');
  if (!md || !bm) return;
  if (open) menuReturnEl = document.activeElement;
  md.hidden = !open;
  md.classList.toggle('on', open);
  bm.setAttribute('aria-expanded', String(open));
  setBgInert(open);
  if (open) {
    qs('#closeMenu')?.focus();
  } else if (menuReturnEl && menuReturnEl.focus) {
    menuReturnEl.focus();
  }
}

function setNavActive(name) {
  qsa('#pcNav a[data-nav]').forEach((a) => {
    a.classList.toggle('on', a.getAttribute('data-nav') === name);
  });
}

function updateSeo(title, desc) {
  document.title = title;
  const md = qs('meta[name="description"]');
  if (md && desc) md.content = desc;
  const ogt = qs('meta[property="og:title"]');
  if (ogt) ogt.content = title;
  const ogd = qs('meta[property="og:description"]');
  if (ogd && desc) ogd.content = desc;
  const can = qs('link[rel="canonical"]');
  if (can) can.href = `${location.origin}${location.pathname}${location.hash || ''}`;
}

function showPage(html, title, navName, desc) {
  closeCart();
  setMenu(false);
  const hv = qs('#homeView');
  const pv = qs('#pageView');
  if (hv) hv.hidden = true;
  if (pv) {
    pv.innerHTML = html;
    pv.hidden = false;
  }
  document.body.classList.add('subpage-on');
  setNavActive(navName || 'boutique');
  updateSeo(`${title} · ${BRAND.upper}`, desc || BRAND.description);
  window.scrollTo(0, 0);
}

function showHome(anchor) {
  closeCart();
  setMenu(false);
  const hv = qs('#homeView');
  const pv = qs('#pageView');
  if (pv) {
    pv.hidden = true;
    pv.innerHTML = '';
  }
  if (hv) hv.hidden = false;
  document.body.classList.remove('subpage-on');
  setNavActive(anchor === 'sec-collections' ? 'collections' : 'accueil');
  updateSeo(`${BRAND.upper} — Streetwear ${BRAND.city}`, BRAND.description);
  refreshAnimations();
  const red = Boolean(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  if (anchor) {
    const el = document.getElementById(anchor);
    if (el) setTimeout(() => el.scrollIntoView({ behavior: red ? 'auto' : 'smooth' }), 80);
  } else {
    window.scrollTo(0, 0);
  }
}

/** Analyse le hash courant et rend la vue correspondante. */
export function renderRoute() {
  const h = (location.hash || '').slice(1);
  if (!h || h === 'accueil' || h === 'sec-hero') {
    showHome('');
    return;
  }
  if (h.startsWith('sec-')) {
    showHome(h);
    return;
  }
  if (h === 'collections') pageCollections(showPage);
  else if (h === 'boutique') pageShop({ cat: 'all', style: '' }, showPage);
  else if (CATS[h]) pageShop({ cat: h }, showPage);
  else if (h === 'packs') pageShop({ cat: 'packs' }, showPage);
  else if (h.startsWith('collection-')) pageShop({ cat: 'all', style: COL_STYLES[h.slice(11)] || '' }, showPage);
  else if (h === 'apropos') pageInfo('about', showPage);
  else if (h === 'contact') pageInfo('contact', showPage);
  else if (h === 'commande') pageCheckout(showPage);
  else if (h.startsWith('produit-')) pageProduct(+h.slice(8), showPage);
  else if (h.startsWith('pack-')) pagePack(+h.slice(5), showPage);
  else showHome('');
}

/** Initialise les écouteurs du routeur SPA. */
export function initRouter() {
  window.addEventListener('hashchange', renderRoute);
  renderRoute();
}
