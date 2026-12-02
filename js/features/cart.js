import { escapeHtml, qs } from '../core/escape.js';
import { formatCFA } from '../core/format.js';
import { getCart, saveCart, productById, packById, packPrice, resolveImg } from '../core/store.js';

let dialogReturnEl = null;

/**
 * Affiche un toast temporaire en bas de l'écran.
 * @param {string} msg
 */
export function toast(msg) {
  const t = qs('#lyToast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => t.classList.remove('on'), 2400);
}

/**
 * Rend le fond de page inerte pendant l'ouverture d'un tiroir modal.
 * @param {boolean} on
 */
export function setBgInert(on) {
  if (on && document.activeElement && document.activeElement.blur) {
    document.activeElement.blur();
  }
  ['#page', '#sec-footer', '#hdr'].forEach((sel) => {
    const el = qs(sel);
    if (!el) return;
    if (on) {
      el.setAttribute('aria-hidden', 'true');
      el.inert = true;
    } else {
      el.removeAttribute('aria-hidden');
      el.inert = false;
    }
  });
}

/**
 * Retourne les informations affichables d'une ligne de panier (produit ou pack).
 * @param {object} line
 * @returns {{n: string, price: number, img: string, s: string}}
 */
export function cartLineInfo(line) {
  if (line.pack) {
    const k = packById(line.pack);
    if (!k) return { n: 'Pack retiré', price: 0, img: '', s: '' };
    const firstProd = productById((k.items || [])[0]) || {};
    const im = k.img ? resolveImg(k.img) : resolveImg((firstProd.imgs || [])[0]);
    return {
      n: k.n,
      price: packPrice(k),
      img: im,
      s: (line.sizes || []).filter(Boolean).join(' · ') || `${(k.items || []).length} pièces`
    };
  }
  const p = productById(line.id);
  if (!p) return { n: 'Article retiré', price: 0, img: '', s: line.s || '' };
  return { n: p.n, price: +p.p || 0, img: resolveImg((p.imgs || [])[0]), s: line.s || '' };
}

/**
 * Calcule les totaux du panier.
 * @returns {{n: number, sub: number, tot: number}}
 */
export function cartTotals() {
  const c = getCart();
  let sub = 0;
  let n = 0;
  c.forEach((l) => {
    const qty = +l.q || 1;
    sub += cartLineInfo(l).price * qty;
    n += qty;
  });
  return { n, sub, tot: sub };
}

/**
 * Met à jour le DOM du tiroir panier et le badge compteur.
 */
export function renderCart() {
  const c = getCart();
  const T = cartTotals();
  const cnt = qs('#cartCnt');
  if (cnt) {
    cnt.textContent = String(T.n);
    cnt.hidden = !T.n;
  }
  const body = qs('#cartBody');
  const foot = qs('#cartFoot');
  if (!body || !foot) return;

  if (!c.length) {
    body.innerHTML =
      '<p class="ly-empty">Ton panier est vide.</p><a class="ly-btn" href="#boutique">Découvrir la boutique</a>';
    foot.innerHTML = '';
    return;
  }

  body.innerHTML = c
    .map((l, i) => {
      const info = cartLineInfo(l);
      return (
        `<div class="c-row">` +
        (info.img
          ? `<img src="${escapeHtml(info.img)}" alt="${escapeHtml(info.n)}" width="64" height="85">`
          : '<div class="img-box"></div>') +
        `<div><b>${escapeHtml(info.n)}</b><small>${escapeHtml(info.s)}</small>` +
        `<div class="qty"><button type="button" data-cq="${i}" data-d="-1" aria-label="Moins">−</button>` +
        `<span>${l.q}</span><button type="button" data-cq="${i}" data-d="1" aria-label="Plus">+</button></div>` +
        `<button class="c-rm" type="button" data-crm="${i}">Retirer</button></div>` +
        `<b>${formatCFA(info.price * l.q)}</b></div>`
      );
    })
    .join('');

  foot.innerHTML =
    `<div class="c-sum"><div><span>Sous-total (TTC)</span><span>${formatCFA(T.sub)}</span></div>` +
    `<div class="tot"><span>Total</span><span>${formatCFA(T.tot)}</span></div>` +
    '<a class="ly-btn" href="#commande">Passer la commande</a></div>';
}

/**
 * Ajoute un produit au panier.
 * @param {number|string} id
 * @param {string} size
 * @param {number} qty
 */
export function addToCart(id, size, qty) {
  const c = getCart();
  const k = `${id}|0|${size}`;
  const found = c.find((l) => l.k === k);
  if (found) found.q += qty;
  else c.push({ k, id: +id, o: 0, s: size, q: qty });
  saveCart(c);
  renderCart();
}

/**
 * Ajoute un pack au panier.
 * @param {number|string} id
 * @param {string[]} sizes
 * @param {number} qty
 */
export function addPackToCart(id, sizes, qty) {
  const c = getCart();
  const k = `pk${id}|${sizes.join(',')}`;
  const found = c.find((l) => l.k === k);
  if (found) found.q += qty;
  else c.push({ k, pack: +id, sizes, q: qty });
  saveCart(c);
  renderCart();
}

/** Ouvre le tiroir panier avec gestion du focus. */
export function openCart() {
  const ov = qs('#ov');
  const dr = qs('#cartDrawer');
  if (!ov || !dr) return;
  dialogReturnEl = document.activeElement;
  renderCart();
  ov.hidden = false;
  dr.hidden = false;
  setBgInert(true);
  const cl = qs('#closeCart');
  if (cl) cl.focus();
}

/** Ferme le tiroir panier et restaure le focus. */
export function closeCart() {
  const ov = qs('#ov');
  const dr = qs('#cartDrawer');
  if (!ov || !dr || dr.hidden) return;
  ov.hidden = true;
  dr.hidden = true;
  setBgInert(false);
  if (dialogReturnEl && dialogReturnEl.focus) dialogReturnEl.focus();
}
