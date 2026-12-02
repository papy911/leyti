import { BRAND } from '../data/brand.js';
import { escapeHtml, qs } from '../core/escape.js';
import { formatCFA } from '../core/format.js';
import { getCart, saveCart, getDB, getSettings } from '../core/store.js';
import { setStore } from '../core/storage.js';
import { cartLineInfo, cartTotals, renderCart, toast } from './cart.js';

let lastOrderAt = 0;

/**
 * Valide et soumet la commande vers WhatsApp + enregistrement local.
 * @param {SubmitEvent} e
 */
function submitOrder(e) {
  e.preventDefault();
  if (Date.now() - lastOrderAt < 3000) {
    toast('Envoi en cours…');
    return;
  }
  const c = getCart();
  if (!c.length) return;

  const nm = (qs('#coName')?.value || '').trim();
  const ph = (qs('#coPhone')?.value || '').trim();
  const ad = (qs('#coAddr')?.value || '').trim();
  const ct = (qs('#coCity')?.value || '').trim();
  const digits = ph.replace(/\D/g, '');
  if (nm.length < 2 || digits.length < 9 || ad.length < 3) {
    toast('Vérifie ton nom, téléphone (+221 7X…) et adresse.');
    return;
  }

  lastOrderAt = Date.now();
  const s = getSettings();
  const T = cartTotals();
  const sel = qs('#coZone');
  const opt = sel && sel.options[sel.selectedIndex];
  const zoneId = sel ? sel.value : '';
  const zoneNm = opt ? opt.textContent : '';
  const fee = opt ? +opt.getAttribute('data-fee') || 0 : 0;
  const pay = qs('#coPay')?.value || 'Wave';
  const no = `LY-${Math.floor(100000 + Math.random() * 899999)}`;

  const lines = c.map((l) => {
    const info = cartLineInfo(l);
    return {
      id: l.id || null,
      pack: l.pack || null,
      n: info.n,
      s: info.s,
      q: Math.max(1, Math.min(50, +l.q || 1)),
      pr: info.price
    };
  });

  const summary =
    `Nouvelle commande LEYTI ${no}\nClient: ${nm}\nTél: ${ph}\nAdresse: ${ad}, ${ct} (${zoneNm})\nPaiement: ${pay}\nArticles:\n` +
    lines.map((l) => `- ${l.q}x ${l.n}${l.s ? ` (${l.s})` : ''} : ${formatCFA(l.pr * l.q)}`).join('\n') +
    `\nTotal TTC + livraison: ${formatCFA(T.tot + fee)}`;

  const wd = String(s.whatsapp || BRAND.whatsappPhone).replace(/\D/g, '');
  const waUrl = `https://wa.me/${wd}?text=${encodeURIComponent(summary)}`;
  const win = window.open(waUrl, '_blank', 'noopener,noreferrer');

  const db = getDB() || {};
  if (!Array.isArray(db.orders)) db.orders = [];
  db.orders.push({
    no,
    name: nm,
    phone: ph,
    address: ad,
    city: ct,
    pay,
    lines,
    sub: T.sub,
    disc: 0,
    discp: 0,
    total: T.tot,
    status: 'nouvelle',
    paid: false,
    at: Date.now(),
    ship: {
      st: 'attente',
      zone: zoneId,
      fee,
      driver: '',
      eta: '',
      track: '',
      hist: [{ st: 'attente', at: Date.now() }]
    }
  });
  setStore('db', db);

  saveCart([]);
  renderCart();

  const pv = qs('#pageView');
  if (pv) {
    pv.innerHTML =
      `<div class="co-ok"><span class="co-ok__tag">Commande prête</span>` +
      `<h1>Merci <span class="serif-it">${escapeHtml(nm)}</span></h1>` +
      `<p>Récapitulatif <b>${escapeHtml(no)}</b> · <span class="co-ok__total">${formatCFA(T.tot + fee)}</span></p>` +
      `<p class="ly-muted ly-mt-sm">${
        win
          ? 'Ta commande a été ouverte dans WhatsApp pour confirmation directe avec la boutique.'
          : "Clique ci-dessous pour finaliser l'envoi sur WhatsApp :"
      }</p>` +
      `<div class="co-ok__actions"><a class="ly-btn" href="${escapeHtml(waUrl)}" target="_blank" rel="noopener noreferrer">Envoyer sur WhatsApp</a>` +
      '<a class="ly-btn o" href="#boutique">Continuer mes achats</a></div></div>';
  }
  window.scrollTo(0, 0);
}

/**
 * Affiche la page de commande.
 * @param {Function} showPage
 */
export function pageCheckout(showPage) {
  const c = getCart();
  if (!c.length) {
    showPage(
      '<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><span>Commande</span></div>' +
        '<div class="co-ok co-empty"><h1>Ton panier est vide</h1><p class="ly-muted ly-mt-sm">Découvre nos collections et ajoute des pièces avant de commander.</p><div class="ly-mt-md"><a class="ly-btn" href="#boutique">Voir la boutique</a></div></div>',
      'Commande',
      'boutique'
    );
    return;
  }

  const s = getSettings();
  const T = cartTotals();
  const linesHtml = c
    .map((l) => {
      const info = cartLineInfo(l);
      return (
        `<div class="c-row">${
          info.img
            ? `<img src="${escapeHtml(info.img)}" alt="${escapeHtml(info.n)}" width="64" height="85">`
            : '<div></div>'
        }<div><b>${escapeHtml(info.n)}</b><small>${escapeHtml(info.s)} · x${l.q}</small></div><b>${formatCFA(info.price * l.q)}</b></div>`
      );
    })
    .join('');

  const html =
    '<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><a href="#boutique">Boutique</a><span>›</span><span>Commande</span></div>' +
    '<div class="pg-head"><h1>Finaliser la commande</h1><p>Livraison rapide à Dakar et dans tout le Sénégal. Prix TTC en FCFA.</p></div>' +
    '<div class="co-grid"><form class="co-form" id="coForm">' +
    '<label>Nom complet *<input id="coName" required minlength="2" maxlength="80" autocomplete="name"></label>' +
    '<label>Téléphone Sénégal * (ex: +221 77 123 45 67)<input id="coPhone" type="tel" required minlength="9" maxlength="25" autocomplete="tel"></label>' +
    '<label>Adresse de livraison *<input id="coAddr" required minlength="3" maxlength="160" autocomplete="street-address"></label>' +
    '<label>Ville<input id="coCity" required maxlength="60" value="Dakar"></label>' +
    `<label>Zone de livraison<select id="coZone">${(s.zones || [])
      .map((z) => `<option value="${escapeHtml(z.id)}" data-fee="${+z.fee || 0}">${escapeHtml(z.name)} (+${formatCFA(z.fee || 0)})</option>`)
      .join('')}</select></label>` +
    `<label>Moyen de paiement<select id="coPay">${(s.pays || [])
      .map((m) => `<option value="${escapeHtml(m)}">${escapeHtml(m)}</option>`)
      .join('')}</select></label>` +
    '<p class="news-consent">En validant, tu acceptes nos <a href="pages/cgv.html">CGV</a> et notre <a href="pages/confidentialite.html">politique de confidentialité</a>.</p>' +
    '<button class="ly-btn" type="submit">Envoyer la commande sur WhatsApp</button></form>' +
    `<div class="co-box">${linesHtml}<div class="c-sum ly-mt-md"><div><span>Sous-total (TTC)</span><span>${formatCFA(T.sub)}</span></div>` +
    `<div><span>Livraison</span><span id="coFee">—</span></div><div class="tot"><span>Total à payer</span><span id="coTot">${formatCFA(T.tot)}</span></div></div></div></div>`;

  showPage(html, 'Commande', 'boutique');

  const updFee = () => {
    const sel = qs('#coZone');
    const opt = sel && sel.options[sel.selectedIndex];
    const fee = opt ? +opt.getAttribute('data-fee') || 0 : 0;
    const feeEl = qs('#coFee');
    const totEl = qs('#coTot');
    if (feeEl) feeEl.textContent = fee ? formatCFA(fee) : 'Gratuite';
    if (totEl) totEl.textContent = formatCFA(T.tot + fee);
  };
  updFee();
  qs('#coZone')?.addEventListener('change', updFee);
  qs('#coForm')?.addEventListener('submit', submitOrder);
}

/**
 * Affiche les pages À propos ou Contact.
 * @param {'about'|'contact'} tab
 * @param {Function} showPage
 */
export function pageInfo(tab, showPage) {
  const s = getSettings();
  if (tab === 'about') {
    showPage(
      '<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><span>À propos</span></div>' +
        `<div class="pg-head"><h1>À propos de <span class="serif-it">${escapeHtml(BRAND.display)}</span></h1><p>Streetwear africain premium entre Dakar et le monde.</p></div>` +
        `<div class="co-box ly-card-box--narrow"><h2>Une démarche. Une allure. Un mouvement.</h2><p>${escapeHtml(BRAND.display)} conçoit des pièces fortes en séries courtes : ensembles structurés, t-shirts graphiques, vestes tailleur, chaussures et accessoires pensés pour composer une tenue complète.</p><p class="ly-muted">Collections actuelles : Trajectoire, Horizon 26, Cineraria et Mbëkk Mi.</p><div class="err-acts ly-mt-md"><a class="ly-btn ly-btn-auto" href="#boutique">Découvrir la boutique</a><a class="ly-btn o ly-btn-auto" href="#contact">Nous contacter</a></div></div>`,
      'À propos',
      'apropos'
    );
    return;
  }

  showPage(
    '<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><span>Contact</span></div>' +
      '<div class="pg-head"><h1>Contact</h1><p>Une question sur une taille, une livraison ou une pièce ? Écris-nous.</p></div>' +
      '<div class="co-grid"><form class="co-form" id="infoForm">' +
      '<label>Nom *<input id="inName" required minlength="2"></label>' +
      '<label>E-mail *<input id="inMail" type="email" required></label>' +
      '<label>Message *<textarea id="inBody" rows="4" required minlength="5"></textarea></label>' +
      '<p class="news-consent">Données traitées selon notre <a href="pages/confidentialite.html">politique de confidentialité</a>.</p>' +
      '<button class="ly-btn" type="submit">Envoyer via WhatsApp / E-mail</button>' +
      '<p id="infoMsg" class="com-msg" role="status" aria-live="polite"></p></form>' +
      `<div class="co-box"><p><b>Adresse :</b> ${escapeHtml(s.address)}</p><p><b>E-mail :</b> <a href="mailto:${escapeHtml(s.email)}">${escapeHtml(s.email)}</a></p><p><b>Téléphone :</b> ${escapeHtml(s.phone)}</p></div></div>`,
    'Contact',
    'contact'
  );

  qs('#infoForm')?.addEventListener('submit', function (ev) {
    ev.preventDefault();
    const txt = `Message de ${(qs('#inName')?.value || '').trim()} (${(qs('#inMail')?.value || '').trim()}) :\n${(qs('#inBody')?.value || '').trim()}`;
    const wd = String(s.whatsapp || BRAND.whatsappPhone).replace(/\D/g, '');
    if (wd) window.open(`https://wa.me/${wd}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener,noreferrer');
    const msg = qs('#infoMsg');
    if (msg) msg.textContent = 'Message préparé pour envoi direct.';
    this.reset();
  });
}

/** Initialise le formulaire newsletter en bas d'accueil. */
export function initNewsletter() {
  const form = qs('#newsForm');
  if (!form) return;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const em = (qs('#newsEmail')?.value || '').trim();
    const s = getSettings();
    const msg = qs('#newsMsg');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
      if (msg) msg.textContent = 'Entre une adresse e-mail valide.';
      return;
    }
    const wd = String(s.whatsapp || '').replace(/\D/g, '');
    if (wd) {
      window.open(
        `https://wa.me/${wd}?text=${encodeURIComponent(`Bonjour LEYTI, je souhaite rejoindre la newsletter avec : ${em}`)}`,
        '_blank',
        'noopener,noreferrer'
      );
      if (msg) msg.textContent = 'Redirection vers WhatsApp pour confirmer ton inscription.';
    } else if (msg) {
      msg.textContent = `Écris-nous à ${s.email} pour être ajouté aux avant-premières.`;
    }
    this.reset();
  });
}
