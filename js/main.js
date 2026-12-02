import { BRAND } from './data/brand.js';
import { HOME_DATA } from './data/collections.js';
import { escapeHtml, qs, qsa } from './core/escape.js';
import { formatCFA } from './core/format.js';
import {
  getSettings,
  productById,
  resolveImg,
  imgAttrs,
  getCart,
  saveCart,
  validateCatalog
} from './core/store.js';
import { initRouter, renderRoute, setMenu } from './core/router.js';
import { initHeroVideo } from './features/hero-video.js';
import {
  addToCart,
  addPackToCart,
  renderCart,
  openCart,
  closeCart,
  toast
} from './features/cart.js';
import { SHOP_STATE, CUR_PROD, sizesOf, renderShopGrid } from './features/shop.js';
import { initNewsletter } from './features/checkout.js';
import { initAnimations } from './features/animations.js';

function lazyImg(src, alt, w, h) {
  if (!src) return `<div class="img-box" aria-label="${escapeHtml(alt)}"><span class="wipe" aria-hidden="true"></span></div>`;
  return `<div class="img-box"><span class="wipe" aria-hidden="true"></span>${imgAttrs(src, alt, w, h, false)}</div>`;
}

function renderHomeSections() {
  const cy = qs('#copyYear');
  if (cy) cy.textContent = String(new Date().getFullYear());
  qsa('.b-upper').forEach((el) => (el.textContent = BRAND.upper));
  qsa('.b-disp').forEach((el) => (el.textContent = BRAND.display));

  const colGrid = qs('#colGrid');
  if (colGrid) {
    colGrid.innerHTML = HOME_DATA.collections
      .map((c, i) => {
        const r = i % 2 === 1;
        const media = c.video
          ? `<div class="img-box"><span class="wipe" aria-hidden="true"></span><video class="col-vid" src="${escapeHtml(c.video)}" poster="${escapeHtml(c.img || '')}" autoplay muted loop playsinline preload="auto" aria-hidden="true" tabindex="-1"></video></div>`
          : lazyImg(c.img, c.alt, 300, r ? 320 : 430);
        return `<a class="col-card${r ? ' r' : ''}" href="#collection-${escapeHtml(c.id)}">${media}<h3>${escapeHtml(c.name)}</h3></a>`;
      })
      .join('');

    qsa('#colGrid .col-vid').forEach((v) => {
      v.muted = true;
      const tryPlay = () => {
        const p = v.play();
        if (p && p.catch) p.catch(() => {});
      };
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(
          (ents) => {
            ents.forEach((en) => {
              if (en.isIntersecting) tryPlay();
              else {
                try {
                  v.pause();
                } catch {
                  // Ignore
                }
              }
            });
          },
          { threshold: 0.05 }
        ).observe(v);
      } else {
        tryPlay();
      }
    });
  }

  const manLines = qs('#manLines');
  if (manLines) {
    manLines.innerHTML = HOME_DATA.manifesto
      .map((l) => `<div class="man-line-w"><p class="man-line">${escapeHtml(l)}</p></div>`)
      .join('');
  }

  renderHomeProducts();

  const cinStairs = qs('#cinStairs');
  if (cinStairs) {
    cinStairs.innerHTML = HOME_DATA.cineraria.stairs
      .map((w, i) => `<div class="cin-stair-w"><p class="cin-stair s${i}">${escapeHtml(w)}</p></div>`)
      .join('');
  }

  const cinGrid = qs('#cinGrid');
  if (cinGrid) {
    cinGrid.innerHTML = HOME_DATA.cineraria.looks
      .map(
        (l) =>
          `<a class="cin-card" href="#produit-${l.prodId || 42}">${lazyImg(l.img, `${l.name} — ${BRAND.display}`, 300, 400)}<h3>${escapeHtml(l.name)}</h3><p>${escapeHtml(l.desc)}</p></a>`
      )
      .join('');
  }

  const track = qs('#comTrack');
  if (track) {
    track.innerHTML = HOME_DATA.community
      .map((c, i) => `<div class="com-slide${i === 0 ? ' act' : ''}">${c.img ? imgAttrs(c.img, c.caption, 320, 420, false) : ''}</div>`)
      .join('');

    const comSlides = qsa('.com-slide', track);
    let cPos = 0;
    const red = Boolean(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const goCom = (i) => {
      if (!comSlides.length) return;
      cPos = (i + comSlides.length) % comSlides.length;
      comSlides.forEach((s, k) => s.classList.toggle('act', k === cPos));
      comSlides[cPos].scrollIntoView({ behavior: red ? 'auto' : 'smooth', inline: 'center', block: 'nearest' });
    };
    qs('#comPrev')?.addEventListener('click', () => goCom(cPos - 1));
    qs('#comNext')?.addEventListener('click', () => goCom(cPos + 1));
    track.addEventListener(
      'scroll',
      () => {
        const mid = track.scrollLeft + track.clientWidth / 2;
        let best = 0;
        let bd = 1e9;
        comSlides.forEach((s, i) => {
          const d = Math.abs(s.offsetLeft + s.clientWidth / 2 - mid);
          if (d < bd) {
            bd = d;
            best = i;
          }
        });
        cPos = best;
        comSlides.forEach((s, k) => s.classList.toggle('act', k === best));
      },
      { passive: true }
    );
  }
}

function renderProdCard(p) {
  const real = p.prodId ? productById(p.prodId) : null;
  const img = real && real.imgs && real.imgs[0] ? resolveImg(real.imgs[0]) : p.img;
  const price = real ? real.p : p.price;
  const href = p.prodId ? `#produit-${p.prodId}` : '#boutique';
  return `<a class="prod-card${p.wide ? ' wide' : ''}" href="${href}">${lazyImg(img, `${p.name} ${p.ref}`, p.wide ? 400 : 300, p.wide ? 250 : 400)}<div class="prod-meta"><b>${escapeHtml(p.ref)}</b><span>${formatCFA(price)}</span></div></a>`;
}

function renderHomeProducts() {
  const top = qs('#newGridTop');
  const bot = qs('#newGridBot');
  if (top) top.innerHTML = HOME_DATA.newArrivalsTop.map(renderProdCard).join('');
  if (bot) bot.innerHTML = HOME_DATA.newArrivalsBottom.map(renderProdCard).join('');
}

function applyDynamicSettings() {
  const s = getSettings();
  const ann = qs('#annBar');
  if (ann) {
    ann.textContent = (s.announce || '').trim() || 'Livraison rapide à Dakar · Paiement sécurisé';
    ann.hidden = s.announceOn === false;
  }
  const fc = qs('#ftrContact');
  const fp = qs('#ftrPays');
  if (fc) {
    fc.innerHTML = `<p>${escapeHtml(s.address)}</p><p>${escapeHtml(s.phone)}</p><p>${escapeHtml(s.email)}</p>`;
  }
  if (fp) fp.innerHTML = (s.pays || []).map((m) => `<span>${escapeHtml(m)}</span>`).join('');
  const wd = String(s.whatsapp || BRAND.whatsappPhone).replace(/\D/g, '');
  const ig = qs('#socIg');
  const tt = qs('#socTt');
  const wa = qs('#socWa');
  const tl = qs('#socTel');
  const mp = qs('#socMap');
  if (ig && /^https:\/\//i.test(s.instagram || BRAND.instagram)) ig.href = s.instagram || BRAND.instagram;
  if (tt && /^https:\/\//i.test(s.tiktok || BRAND.tiktok)) tt.href = s.tiktok || BRAND.tiktok;
  if (wa && wd) wa.href = `https://wa.me/${wd}`;
  if (tl && s.phone) tl.href = `tel:${s.phone.replace(/[^\d+]/g, '')}`;
  if (mp) mp.href = BRAND.mapsUrl;
}

function bindGlobalEvents() {
  // Révélation des images sans handler inline `onload=`
  document.addEventListener(
    'load',
    (e) => {
      if (e.target && e.target.tagName === 'IMG') e.target.classList.add('loaded');
    },
    true
  );

  qs('#btnCart')?.addEventListener('click', openCart);
  qs('#closeCart')?.addEventListener('click', closeCart);
  qs('#ov')?.addEventListener('click', closeCart);
  qs('#btnMenu')?.addEventListener('click', () => setMenu(true));
  qs('#closeMenu')?.addEventListener('click', () => setMenu(false));
  qsa('#menuDrawer a').forEach((a) => a.addEventListener('click', () => setMenu(false)));

  document.addEventListener('click', (e) => {
    const qa = e.target.closest('[data-qadd]');
    if (qa) {
      e.preventDefault();
      const qp = productById(+qa.getAttribute('data-qadd'));
      if (qp) {
        const qss = sizesOf(qp);
        if (qss.length === 1) {
          addToCart(qp.id, qss[0], 1);
          toast('Ajouté au panier');
          openCart();
        } else {
          location.hash = `#produit-${qp.id}`;
        }
      }
      return;
    }

    const sc = e.target.closest('[data-scat]');
    if (sc) {
      SHOP_STATE.cat = sc.getAttribute('data-scat');
      SHOP_STATE.style = '';
      qsa('.sh-chip').forEach((b) => b.classList.toggle('on', b === sc));
      renderShopGrid();
      return;
    }

    const ss = e.target.closest('[data-ssty]');
    if (ss) {
      SHOP_STATE.style = ss.getAttribute('data-ssty');
      SHOP_STATE.cat = 'all';
      qsa('.sh-chip').forEach((b) => b.classList.toggle('on', b === ss));
      renderShopGrid();
      return;
    }

    const pt = e.target.closest('[data-pthumb]');
    if (pt) {
      const im = pt.querySelector('img');
      const main = qs('#pdMain');
      if (im && main) main.innerHTML = `<img src="${escapeHtml(im.src)}" alt="" class="loaded">`;
      qsa('.pd-thumbs button').forEach((b) => b.classList.toggle('on', b === pt));
      return;
    }

    const pz = e.target.closest('[data-psz]');
    if (pz) {
      CUR_PROD.s = pz.getAttribute('data-psz');
      qsa('.sz-btn').forEach((b) => b.classList.toggle('on', b === pz));
      const szL = qs('#pdSzL');
      const err = qs('#pdErr');
      if (szL) szL.textContent = `· ${CUR_PROD.s}`;
      if (err) err.textContent = '';
      return;
    }

    const pq = e.target.closest('[data-pq]');
    if (pq) {
      CUR_PROD.q = Math.max(1, CUR_PROD.q + +pq.getAttribute('data-pq'));
      const qEl = qs('#pdQ');
      if (qEl) qEl.textContent = String(CUR_PROD.q);
      return;
    }

    const pka = e.target.closest('[data-pkadd]');
    if (pka) {
      const vals = qsa('.pk-sz').map((s) => s.value);
      if (vals.includes('')) {
        const err = qs('#pdErr');
        if (err) err.textContent = 'Choisis la taille de chaque pièce.';
        return;
      }
      addPackToCart(+pka.getAttribute('data-pkadd'), vals, 1);
      toast('Pack ajouté au panier');
      openCart();
      return;
    }

    if (e.target.id === 'pdAdd' || e.target.id === 'pdBuy') {
      if (!CUR_PROD.s) {
        const err = qs('#pdErr');
        if (err) err.textContent = 'Choisis une taille.';
        return;
      }
      addToCart(CUR_PROD.id, CUR_PROD.s, CUR_PROD.q);
      if (e.target.id === 'pdBuy') location.hash = '#commande';
      else {
        toast('Ajouté au panier');
        openCart();
      }
      return;
    }

    const cq = e.target.closest('[data-cq]');
    if (cq) {
      const c = getCart();
      const i = +cq.getAttribute('data-cq');
      if (c[i]) {
        c[i].q = Math.max(1, c[i].q + +cq.getAttribute('data-d'));
        saveCart(c);
        renderCart();
      }
      return;
    }

    const crm = e.target.closest('[data-crm]');
    if (crm) {
      const c2 = getCart();
      c2.splice(+crm.getAttribute('data-crm'), 1);
      saveCart(c2);
      renderCart();
    }
  });

  document.addEventListener('input', (e) => {
    if (e.target.id === 'shSearch') {
      SHOP_STATE.q = e.target.value;
      renderShopGrid();
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'shSort') {
      SHOP_STATE.sort = e.target.value;
      renderShopGrid();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (qs('#menuDrawer') && !qs('#menuDrawer').hidden) setMenu(false);
      if (qs('#cartDrawer') && !qs('#cartDrawer').hidden) closeCart();
    }
    if (e.ctrlKey && e.shiftKey && (e.key === 'L' || e.key === 'l')) {
      e.preventDefault();
      location.href = ['adm', 'in/'].join('');
    }
  });

  window.addEventListener('storage', (e) => {
    if (e.key === 'leyti:v1:db' || e.key === 'leyti-db') {
      applyDynamicSettings();
      renderHomeProducts();
      renderCart();
      if (qs('#pageView') && !qs('#pageView').hidden && qs('#shGrid')) renderShopGrid();
    }
    if (e.key === 'leyti:v1:cart' || e.key === 'leyti-cart') renderCart();
  });

  // Ouverture secrète admin (5 clics rapides sur le logo ou le tampon)
  let taps = 0;
  let t0 = 0;
  ['.hdr-brand', '.ftr-stamp'].forEach((sel) => {
    qs(sel)?.addEventListener('click', (e) => {
      const now = Date.now();
      taps = now - t0 < 1500 ? taps + 1 : 1;
      t0 = now;
      if (taps >= 5) {
        e.preventDefault();
        taps = 0;
        location.href = ['adm', 'in/'].join('');
      }
    });
  });
}

function boot() {
  validateCatalog();
  applyDynamicSettings();
  renderHomeSections();
  renderCart();
  initNewsletter();
  bindGlobalEvents();
  initHeroVideo();
  initAnimations();
  initRouter();
  if (!qs('#pageView')?.hidden) renderRoute();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
window.addEventListener('load', () => {
  if (window.ScrollTrigger) window.ScrollTrigger.refresh();
});
