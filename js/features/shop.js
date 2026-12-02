import { BRAND } from '../data/brand.js';
import { CATALOG } from '../data/catalog.js';
import { escapeHtml, qs, qsa } from '../core/escape.js';
import { formatCFA } from '../core/format.js';
import {
  CATS,
  STYLES,
  getProducts,
  getPacks,
  productById,
  packById,
  packPrice,
  resolveImg,
  imgAttrs
} from '../core/store.js';

export const SHOP_STATE = { cat: 'all', style: '', q: '', sort: 'd' };
export const CUR_PROD = { id: 0, s: '', q: 1 };

/**
 * Retourne les tailles/pointures disponibles selon la catégorie d'un produit.
 * @param {object} prod
 * @returns {string[]}
 */
export function sizesOf(prod) {
  if (!prod) return ['S', 'M', 'L', 'XL'];
  if (prod.c === 'chaussures') return ['40', '41', '42', '43', '44', '45'];
  if (prod.c === 'montres' || prod.c === 'accessoires') return ['Taille unique'];
  return ['S', 'M', 'L', 'XL', 'XXL'];
}

/**
 * Met à jour le JSON-LD `Product` dans `<head>`.
 * @param {object} prod
 * @param {string} img
 */
function injectProductLd(prod, img) {
  const old = qs('#ldProd');
  if (old) old.remove();
  const sc = document.createElement('script');
  sc.type = 'application/ld+json';
  sc.id = 'ldProd';
  const baseUrl = `${location.origin}${location.pathname.replace(/[^/]*$/, '')}`;
  sc.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: prod.n,
    description: prod.d || BRAND.description,
    image: img ? [`${baseUrl}${img}`] : undefined,
    brand: { '@type': 'Brand', name: BRAND.upper },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'XOF',
      price: prod.p,
      availability: prod.stock === 0 ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock'
    }
  });
  document.head.appendChild(sc);
}

/** Met à jour la grille produits/packs de la boutique selon `SHOP_STATE`. */
export function renderShopGrid() {
  const g = qs('#shGrid');
  if (!g) return;

  if (SHOP_STATE.cat === 'packs') {
    const ks = getPacks();
    const q = SHOP_STATE.q.toLowerCase().trim();
    const kl = ks.filter((k) => !q || k.n.toLowerCase().includes(q));
    if (!kl.length) {
      g.innerHTML = '<p class="ly-empty ly-empty--lg">Aucun pack disponible.</p>';
      return;
    }
    g.innerHTML = kl
      .map((k) => {
        const firstProd = productById((k.items || [])[0]) || {};
        const im = k.img ? resolveImg(k.img) : resolveImg((firstProd.imgs || [])[0]);
        return (
          `<div class="sh-card"><a href="#pack-${k.id}"><div class="img-box">` +
          (im ? imgAttrs(im, k.n, 300, 400, false) : '') +
          `<span class="sh-badge">−${Math.round((+k.off || 0) * 100)}%</span></div>` +
          `<h3>${escapeHtml(k.n)}</h3><p>${formatCFA(packPrice(k))}</p></a></div>`
        );
      })
      .join('');
    return;
  }

  const ps = getProducts();
  const q2 = SHOP_STATE.q.toLowerCase().trim();
  const list = ps.filter((p) => {
    if (SHOP_STATE.cat !== 'all' && p.c !== SHOP_STATE.cat) return false;
    if (SHOP_STATE.style && (!Array.isArray(p.s) || !p.s.includes(SHOP_STATE.style))) return false;
    if (q2 && !`${p.n} ${p.d || ''} ${CATS[p.c] || ''}`.toLowerCase().includes(q2)) return false;
    return true;
  });

  if (SHOP_STATE.sort === 'a') list.sort((a, b) => a.p - b.p);
  if (SHOP_STATE.sort === 'z') list.sort((a, b) => b.p - a.p);

  if (!list.length) {
    g.innerHTML = '<p class="ly-empty ly-empty--lg">Aucun article trouvé.</p>';
    return;
  }

  g.innerHTML = list
    .map((p) => {
      const im = resolveImg((p.imgs || [])[0]);
      const badge =
        p.stock === 0
          ? '<span class="sh-badge">Épuisé</span>'
          : p.b
            ? `<span class="sh-badge">${escapeHtml(p.b)}</span>`
            : '';
      const addBtn =
        p.stock === 0
          ? ''
          : `<button class="sh-plus" type="button" data-qadd="${p.id}" aria-label="Ajouter ${escapeHtml(p.n)}">+</button>`;
      return (
        `<div class="sh-card"><a href="#produit-${p.id}"><div class="img-box">` +
        (im ? imgAttrs(im, p.n, 300, 400, false) : '') +
        `${badge}</div><h3>${escapeHtml(p.n)}</h3><p>${formatCFA(p.p)}</p></a>${addBtn}</div>`
      );
    })
    .join('');
}

/** Initialise le rail garde-robe 3D de la page boutique. */
function initWardrobeRail() {
  const rail = qs('#wrRail');
  const cap = qs('#wrCap');
  if (!rail || !cap) return;
  const red = Boolean(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const items = getProducts()
    .filter((p) => p.c === 'ensembles' || p.c === 'hauts')
    .slice(0, 9);
  if (!items.length) return;

  const midIdx = Math.floor(items.length / 2);
  rail.innerHTML = items
    .map((p, i) => {
      const im = resolveImg((p.imgs || [])[0]);
      return (
        `<a class="wr-item${i === midIdx ? ' act' : ''}" href="#produit-${p.id}" data-wri="${i}">` +
        '<span class="wr-hook" aria-hidden="true"></span>' +
        `<div class="wr-card"><div class="wr-side"></div><div class="wr-front">${im ? imgAttrs(im, p.n, 160, 210, false) : ''}</div></div></a>`
      );
    })
    .join('');

  const els = qsa('.wr-item', rail);
  const st = els.map((el, i) => ({
    el,
    side: el.querySelector('.wr-side'),
    front: el.querySelector('.wr-front'),
    p: i === midIdx ? 1 : 0
  }));
  let activeIdx = midIdx;

  function updCap() {
    const pr = items[activeIdx];
    if (pr) cap.innerHTML = `<b>${escapeHtml(pr.n)}</b><span>${formatCFA(pr.p)}</span>`;
  }
  updCap();

  els.forEach((el, i) => {
    const activate = () => {
      activeIdx = i;
      els.forEach((x, k) => x.classList.toggle('act', k === i));
      updCap();
    };
    el.addEventListener('pointerenter', activate);
    el.addEventListener('focus', activate);
  });

  (function tick() {
    if (!document.body.contains(rail)) return;
    st.forEach((it, i) => {
      const target = i === activeIdx ? 1 : 0;
      it.p += (target - it.p) * (red ? 1 : 0.12);
      const e = Math.max(0, Math.min(1, it.p));
      const dir = i < activeIdx ? -1 : 1;
      it.side.style.transform = `rotateY(${dir * e * 75}deg)`;
      it.side.style.opacity = (1 - e).toFixed(2);
      it.front.style.transform = `rotateY(${(1 - e) * dir * -75}deg) scale(${(0.88 + e * 0.14).toFixed(3)})`;
      it.front.style.opacity = (0.15 + e * 0.85).toFixed(2);
    });
    if (!red) requestAnimationFrame(tick);
  })();
}

/**
 * Affiche la page Boutique complète.
 * @param {object} opts
 * @param {Function} showPage
 */
export function pageShop(opts, showPage) {
  SHOP_STATE.cat = opts?.cat || 'all';
  SHOP_STATE.style = opts?.style || '';
  SHOP_STATE.q = opts?.q || '';

  let title = 'Toute la boutique';
  let sub = `Toutes les pièces ${BRAND.display} disponibles à Dakar.`;
  if (SHOP_STATE.cat === 'packs') {
    title = 'Packs & Combos';
    sub = 'Des tenues complètes vendues ensemble à tarif réduit.';
  } else if (SHOP_STATE.cat !== 'all' && CATS[SHOP_STATE.cat]) {
    title = CATS[SHOP_STATE.cat];
    sub = (CATALOG.CATD && CATALOG.CATD[SHOP_STATE.cat]) || sub;
  } else if (SHOP_STATE.style && STYLES[SHOP_STATE.style]) {
    title = `Collection ${STYLES[SHOP_STATE.style][0]}`;
    sub = STYLES[SHOP_STATE.style][1];
  }

  const cats = Object.keys(CATS);
  const stys = Object.keys(STYLES);
  const html =
    `<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><span>${escapeHtml(title)}</span></div>` +
    `<div class="pg-head"><h1>${escapeHtml(title)}</h1><p>${escapeHtml(sub)}</p></div>` +
    `<div class="sh-bar"><label class="sr-only" for="shSearch">Rechercher une pièce</label>` +
    `<input class="sh-search" id="shSearch" type="search" placeholder="Rechercher une pièce…" value="${escapeHtml(SHOP_STATE.q)}">` +
    `<select class="sh-sort" id="shSort" aria-label="Trier"><option value="d">Nouveautés</option><option value="a">Prix croissant</option><option value="z">Prix décroissant</option></select></div>` +
    `<div class="sh-chips"><button class="sh-chip${SHOP_STATE.cat === 'all' && !SHOP_STATE.style ? ' on' : ''}" data-scat="all">Tout</button>` +
    cats.map((k) => `<button class="sh-chip${SHOP_STATE.cat === k ? ' on' : ''}" data-scat="${k}">${escapeHtml(CATS[k])}</button>`).join('') +
    `<button class="sh-chip${SHOP_STATE.cat === 'packs' ? ' on' : ''}" data-scat="packs">Packs</button>` +
    stys.map((k) => `<button class="sh-chip${SHOP_STATE.style === k ? ' on' : ''}" data-ssty="${k}">${escapeHtml(STYLES[k][0])}</button>`).join('') +
    '</div><div class="wr-wrap" id="wrWrap"><div class="wr-bar"></div><div class="wr-rail" id="wrRail"></div><div class="wr-cap" id="wrCap"></div></div><div class="sh-grid" id="shGrid"></div>';

  showPage(html, title, 'boutique', sub);
  const sortEl = qs('#shSort');
  if (sortEl) sortEl.value = SHOP_STATE.sort;
  initWardrobeRail();
  renderShopGrid();
}

/**
 * Affiche la fiche d'un produit (ou un état « Produit introuvable » si ID invalide).
 * @param {number} id
 * @param {Function} showPage
 */
export function pageProduct(id, showPage) {
  const p = productById(id);
  if (!p) {
    showPage(
      '<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><a href="#boutique">Boutique</a><span>›</span><span>Introuvable</span></div>' +
        '<div class="co-ok co-empty"><h1>Produit introuvable</h1><p class="ly-muted ly-mt-sm">Cette pièce n\'est plus disponible ou le lien est invalide.</p><div class="ly-mt-md"><a class="ly-btn" href="#boutique">Retour à la boutique</a></div></div>',
      'Produit introuvable',
      'boutique'
    );
    return;
  }

  const ss = sizesOf(p);
  CUR_PROD.id = p.id;
  CUR_PROD.s = ss.length === 1 ? ss[0] : '';
  CUR_PROD.q = 1;
  const imgs = p.imgs && p.imgs.length ? p.imgs.map(resolveImg).filter(Boolean) : [];
  injectProductLd(p, imgs[0]);

  let sim = getProducts()
    .filter((x) => x.id !== p.id && x.c === p.c)
    .slice(0, 4);
  if (sim.length < 4) {
    sim = sim.concat(
      getProducts()
        .filter((x) => x.id !== p.id && x.c !== p.c)
        .slice(0, 4 - sim.length)
    );
  }

  const html =
    `<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><a href="#boutique">Boutique</a><span>›</span><a href="#${escapeHtml(p.c)}">${escapeHtml(CATS[p.c] || p.c)}</a><span>›</span><span>${escapeHtml(p.n)}</span></div>` +
    `<div class="pd-wrap"><div class="pd-gal"><div class="pd-main" id="pdMain">${imgs[0] ? imgAttrs(imgs[0], p.n, 600, 800, false) : ''}</div>` +
    (imgs.length > 1
      ? `<div class="pd-thumbs">${imgs
          .map(
            (u, i) =>
              `<button type="button" class="${i ? '' : 'on'}" data-pthumb="${i}" aria-label="Vue ${i + 1}"><img src="${escapeHtml(u)}" alt="${escapeHtml(p.n)}"></button>`
          )
          .join('')}</div>`
      : '') +
    `</div><div class="pd-info"><h1>${escapeHtml(p.n)}</h1>` +
    `<p class="pd-price">${formatCFA(p.p)} <small class="ly-muted">TTC</small></p>` +
    `<p class="pd-desc">${escapeHtml(p.d || '')}</p>` +
    `<span class="pd-lbl">${p.c === 'chaussures' ? 'Pointure' : 'Taille'} <span id="pdSzL">${CUR_PROD.s ? `· ${CUR_PROD.s}` : ''}</span></span>` +
    `<div class="sz-row">${ss.map((s) => `<button type="button" class="sz-btn${CUR_PROD.s === s ? ' on' : ''}" data-psz="${escapeHtml(s)}">${escapeHtml(s)}</button>`).join('')}</div>` +
    '<p class="pd-err" id="pdErr" role="alert"></p>' +
    '<span class="pd-lbl">Quantité</span><div class="qty"><button type="button" data-pq="-1" aria-label="Diminuer">−</button><span id="pdQ">1</span><button type="button" data-pq="1" aria-label="Augmenter">+</button></div>' +
    `<div class="pd-acts">${
      p.stock === 0
        ? '<button class="ly-btn" type="button" disabled>Épuisé</button>'
        : '<button class="ly-btn" type="button" id="pdAdd">Ajouter au panier</button><button class="ly-btn o" type="button" id="pdBuy">Acheter maintenant</button>'
    }</div></div></div>` +
    (sim.length
      ? `<div class="ly-mt-xl"><div class="pg-head"><h2 class="ly-subhead">Vous aimerez aussi</h2></div><div class="sh-grid">${sim
          .map((x) => {
            const im = resolveImg((x.imgs || [])[0]);
            return `<div class="sh-card"><a href="#produit-${x.id}"><div class="img-box">${im ? imgAttrs(im, x.n, 300, 400, false) : ''}</div><h3>${escapeHtml(x.n)}</h3><p>${formatCFA(x.p)}</p></a></div>`;
          })
          .join('')}</div></div>`
      : '');

  showPage(html, p.n, 'boutique', p.d || p.n);
}

/**
 * Affiche la fiche d'un pack.
 * @param {number} id
 * @param {Function} showPage
 */
export function pagePack(id, showPage) {
  const k = packById(id);
  if (!k) {
    location.hash = '#packs';
    return;
  }
  const firstProd = productById((k.items || [])[0]) || {};
  const im = k.img ? resolveImg(k.img) : resolveImg((firstProd.imgs || [])[0]);
  const items = (k.items || []).map(productById).filter(Boolean);

  const html =
    `<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><a href="#packs">Packs</a><span>›</span><span>${escapeHtml(k.n)}</span></div>` +
    `<div class="pd-wrap"><div class="pd-gal"><div class="pd-main">${im ? imgAttrs(im, k.n, 600, 800, false) : ''}</div></div>` +
    `<div class="pd-info"><h1>${escapeHtml(k.n)}</h1><p class="pd-price">${formatCFA(packPrice(k))}</p>` +
    `<p class="pd-desc">${escapeHtml(k.d || '')}</p>` +
    '<span class="pd-lbl">Taille de chaque pièce</span>' +
    items
      .map((p) => {
        const ss = sizesOf(p);
        return (
          `<div class="co-item"><span>${escapeHtml(p.n)}</span>` +
          `<select class="sh-sort pk-sz" aria-label="Taille ${escapeHtml(p.n)}">` +
          (ss.length === 1
            ? `<option value="${ss[0]}">${ss[0]}</option>`
            : `<option value="">Choisir</option>${ss.map((s) => `<option>${s}</option>`).join('')}`) +
          '</select></div>'
        );
      })
      .join('') +
    '<p class="pd-err" id="pdErr" role="alert"></p>' +
    `<div class="pd-acts"><button class="ly-btn" type="button" data-pkadd="${k.id}">Ajouter le pack au panier</button></div></div></div>`;

  showPage(html, k.n, 'boutique', k.d || k.n);
}

/**
 * Affiche la page Collections Privées (mur de photos collées).
 * @param {Function} showPage
 */
export function pageCollections(showPage) {
  let rares = getProducts()
    .filter((p) => p.b === 'Pièce unique' || p.b === 'Best-seller' || p.p >= 58000)
    .sort((a, b) => b.p - a.p)
    .slice(0, 9);
  if (!rares.length) rares = getProducts().slice().sort((a, b) => b.p - a.p).slice(0, 6);

  const cards = rares
    .map((p, i) => {
      const im = resolveImg((p.imgs || [])[0]);
      const num = i + 1 < 10 ? `0${i + 1}` : String(i + 1);
      const tag = p.b || 'Édition rare';
      return (
        `<a class="wall-pin" href="#produit-${p.id}"><span class="wall-tape" aria-hidden="true"></span>` +
        `<div class="wall-img">${im ? imgAttrs(im, p.n, 300, 400, false) : ''}</div>` +
        `<div class="wall-cap"><div class="wall-meta"><span>Archive N° ${num}</span><span>${escapeHtml(tag)}</span></div>` +
        `<h2>${escapeHtml(p.n)}</h2><span class="wall-pr">${formatCFA(p.p)}</span></div></a>`
      );
    })
    .join('');

  const html =
    '<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><span>Collections Privées</span></div>' +
    `<div class="wall-hero"><small>Salon Privé · Séries Limitées</small><h1>Les Pièces d'Exception <span class="serif-it">${escapeHtml(BRAND.display)}</span></h1>` +
    '<p>Une sélection exclusive réservée aux amateurs de coupes rares, matières nobles et éditions numérotées.</p></div>' +
    `<div class="wall-board"><div class="wall-grid">${cards}</div></div>` +
    '<div class="ly-center ly-mt-lg"><a class="ly-btn o ly-btn-auto" href="#boutique">Voir toute la boutique</a></div>';

  showPage(html, 'Collections Privées', 'collections');
}
