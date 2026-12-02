/* LEYTI — Vitrine éditoriale, routage SPA pleine page et logique e-commerce */
(function(){
'use strict';
var D=window.LEYTI_DATA;if(!D)return;
var B=D.brand,CAT=window.LEYTI_CAT||{CATS:{},STY:{},DP:[],DPK:[],BI:{}};
var DB_KEY='leyti-db',CART_KEY='leyti-cart';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var fmt=function(n){return Math.round(n||0).toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g,' ')+' FCFA'};
var red=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var saveData=navigator.connection&&navigator.connection.saveData;

/* ---------- Couche données ---------- */
var DEF_SET={
  announce:'Livraison rapide à Dakar · Paiement sécurisé',announceOn:true,
  email:'contact@leyti.sn',phone:'+221 77 000 00 00',address:'Dakar, Sénégal',
  whatsapp:'221770000000',instagram:'https://instagram.com',tiktok:'https://tiktok.com',
  pays:['Wave','Orange Money','Free Money','À la livraison'],
  zones:[{id:'z1',name:'Dakar Plateau & centre',fee:1500},{id:'z2',name:'Dakar banlieue',fee:2000},{id:'z3',name:'Thiès / Mbour',fee:3000},{id:'z4',name:'Autres régions',fee:5000}]
};
function getDB(){try{return JSON.parse(localStorage.getItem(DB_KEY)||'null')||{}}catch(e){return {}}}
function getSettings(){
  var s=Object.assign({},DEF_SET,(getDB().settings)||{} );
  if(!Array.isArray(s.pays)||!s.pays.length)s.pays=DEF_SET.pays;
  if(!Array.isArray(s.zones))s.zones=DEF_SET.zones;
  return s;
}
function getProducts(){
  var db=getDB();
  var list=(db.settings&&db.settings.seeded&&Array.isArray(db.products))?db.products:(CAT.DP||[]);
  return list.filter(function(p){return p.visible!==false}).slice().sort(function(a,b){return (a.ord||0)-(b.ord||0)});
}
function getPacks(){
  var db=getDB();
  var list=(db.settings&&db.settings.seeded&&Array.isArray(db.packs))?db.packs:(CAT.DPK||[]);
  return list.filter(function(k){return k.visible!==false&&(k.items||[]).length>=2}).slice().sort(function(a,b){return (a.ord||0)-(b.ord||0)});
}
function prodById(id){
  var ps=getProducts();id=+id;
  for(var i=0;i<ps.length;i++)if(+ps[i].id===id)return ps[i];
  var dp=CAT.DP||[];
  for(var j=0;j<dp.length;j++)if(+dp[j].id===id)return dp[j];
  return null;
}
function packById(id){
  var ks=getPacks();id=+id;
  for(var i=0;i<ks.length;i++)if(+ks[i].id===id)return ks[i];
  return null;
}
function packPrice(k){
  var s=0;(k.items||[]).forEach(function(id){var p=prodById(id);if(p)s+=+p.p||0});
  return Math.round(s*(1-(+k.off||0))/500)*500;
}
function resolveImg(id){
  if(!id)return '';
  if(CAT.BI&&CAT.BI[id])return CAT.BI[id];
  try{return localStorage.getItem('leyti-img-'+id)||''}catch(e){return ''}
}
function imgAttrs(src,alt,w,h,prio){
  if(!src)return '';
  var ss='';
  if(/assets\/img\/b\d+\.webp$/.test(src)){
    ss=' srcset="'+src.replace('.webp','-400.webp')+' 400w, '+src+' 1000w" sizes="(max-width:640px) 48vw, 33vw"';
  }
  return '<img src="'+src+'"'+ss+' alt="'+esc(alt)+'" '+(prio?'fetchpriority="high"':'loading="lazy"')+' decoding="async" width="'+(w||300)+'" height="'+(h||400)+'" onload="this.classList.add(\'loaded\')">';
}
function sizesOf(p){
  if(!p)return ['S','M','L','XL'];
  return p.c==='chaussures'?['40','41','42','43','44','45']:(p.c==='montres'||p.c==='accessoires')?['Taille unique']:['S','M','L','XL','XXL'];
}
function toast(m){
  var t=$('#lyToast');if(!t)return;
  t.textContent=m;t.classList.add('on');clearTimeout(toast._t);
  toast._t=setTimeout(function(){t.classList.remove('on')},2400);
}

/* ---------- Marque, Année, Annonce & SEO dynamique ---------- */
var cy=$('#copyYear');if(cy)cy.textContent=String(new Date().getFullYear());
$$('.b-upper').forEach(function(el){el.textContent=B.upper});
$$('.b-disp').forEach(function(el){el.textContent=B.display});

function updateSeo(title,desc){
  document.title=title;
  var md=$('meta[name="description"]');if(md&&desc)md.content=desc;
  var ogt=$('meta[property="og:title"]');if(ogt)ogt.content=title;
  var ogd=$('meta[property="og:description"]');if(ogd&&desc)ogd.content=desc;
  var can=$('link[rel="canonical"]');
  if(can)can.href='https://papy911.github.io/leyti/'+(location.hash||'');
}

function applyDynamicSettings(){
  var s=getSettings();
  var ann=$('#annBar');
  if(ann){
    ann.textContent=(s.announce||'').trim()||'Livraison rapide à Dakar · Paiement sécurisé';
    ann.hidden=s.announceOn===false;
  }
  var fc=$('#ftrContact'),fp=$('#ftrPays');
  if(fc)fc.innerHTML='<p>'+esc(s.address)+'</p><p>'+esc(s.phone)+'</p><p>'+esc(s.email)+'</p>';
  if(fp)fp.innerHTML=(s.pays||[]).map(function(m){return '<span>'+esc(m)+'</span>'}).join('');
  var wd=String(s.whatsapp||'').replace(/\D/g,'');
  var ig=$('#socIg'),tt=$('#socTt'),wa=$('#socWa'),tl=$('#socTel');
  if(ig&&/^https:\/\//i.test(s.instagram||''))ig.href=s.instagram;
  if(tt&&/^https:\/\//i.test(s.tiktok||''))tt.href=s.tiktok;
  if(wa&&wd)wa.href='https://wa.me/'+wd;
  if(tl&&s.phone)tl.href='tel:'+s.phone.replace(/[^\d+]/g,'');
}
applyDynamicSettings();

/* ---------- Rendu des sections de la page d'accueil ---------- */
function lazyImg(src,alt,w,h){
  if(!src)return '<div class="img-box" aria-label="'+esc(alt)+'"><span class="wipe" aria-hidden="true"></span></div>';
  return '<div class="img-box"><span class="wipe" aria-hidden="true"></span>'+imgAttrs(src,alt,w,h,false)+'</div>';
}

function colMedia(c,w,h){
  if(c.video){
    return '<div class="img-box"><span class="wipe" aria-hidden="true"></span><video class="col-vid" src="'+esc(c.video)+'" poster="'+esc(c.img||'')+'" autoplay muted loop playsinline preload="auto" aria-hidden="true" tabindex="-1"></video></div>';
  }
  return lazyImg(c.img,c.alt,w,h);
}

$('#colGrid').innerHTML=D.collections.map(function(c,i){
  var r=i%2===1;
  return '<a class="col-card'+(r?' r':'')+'" href="#collection-'+c.id+'">'+colMedia(c,300,r?320:430)+'<h3>'+esc(c.name)+'</h3></a>';
}).join('');

$$('#colGrid .col-vid').forEach(function(v){
  v.muted=true;
  var tryPlay=function(){var p=v.play();if(p&&p.catch)p.catch(function(){})};
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(ents){
      ents.forEach(function(en){
        if(en.isIntersecting)tryPlay();
        else try{v.pause()}catch(e){}
      });
    },{threshold:0.05}).observe(v);
  }else{tryPlay()}
});

$('#manLines').innerHTML=D.manifesto.map(function(l){
  return '<div class="man-line-w"><p class="man-line">'+esc(l)+'</p></div>';
}).join('');

function renderProdCard(p){
  var real=p.prodId?prodById(p.prodId):null;
  var img=(real&&real.imgs&&real.imgs[0])?resolveImg(real.imgs[0]):p.img;
  var price=real?real.p:p.price;
  var href=p.prodId?('#produit-'+p.prodId):'#boutique';
  return '<a class="prod-card'+(p.wide?' wide':'')+'" href="'+href+'">'+lazyImg(img,p.name+' '+p.ref,p.wide?400:300,p.wide?250:400)+'<div class="prod-meta"><b>'+esc(p.ref)+'</b><span>'+fmt(price)+'</span></div></a>';
}
function renderHomeProducts(){
  $('#newGridTop').innerHTML=D.newArrivalsTop.map(renderProdCard).join('');
  $('#newGridBot').innerHTML=D.newArrivalsBottom.map(renderProdCard).join('');
}
renderHomeProducts();

$('#cinStairs').innerHTML=D.cineraria.stairs.map(function(w,i){
  return '<div class="cin-stair-w"><p class="cin-stair s'+i+'">'+esc(w)+'</p></div>';
}).join('');
$('#cinGrid').innerHTML=D.cineraria.looks.map(function(l){
  return '<a class="cin-card" href="#produit-'+(l.prodId||42)+'">'+lazyImg(l.img,l.name+' — '+B.display,300,400)+'<h3>'+esc(l.name)+'</h3><p>'+esc(l.desc)+'</p></a>';
}).join('');

var track=$('#comTrack');
track.innerHTML=D.community.map(function(c,i){
  return '<div class="com-slide'+(i===0?' act':'')+'">'+(c.img?imgAttrs(c.img,c.caption,320,420,false):'')+'</div>';
}).join('');

var comSlides=$$('.com-slide'),cPos=0;
function goCom(i){
  if(!comSlides.length)return;
  cPos=(i+comSlides.length)%comSlides.length;
  comSlides.forEach(function(s,k){s.classList.toggle('act',k===cPos)});
  comSlides[cPos].scrollIntoView({behavior:red?'auto':'smooth',inline:'center',block:'nearest'});
}
$('#comPrev').addEventListener('click',function(){goCom(cPos-1)});
$('#comNext').addEventListener('click',function(){goCom(cPos+1)});
track.addEventListener('scroll',function(){
  var mid=track.scrollLeft+track.clientWidth/2,best=0,bd=1e9;
  comSlides.forEach(function(s,i){var d=Math.abs(s.offsetLeft+s.clientWidth/2-mid);if(d<bd){bd=d;best=i}});
  cPos=best;comSlides.forEach(function(s,k){s.classList.toggle('act',k===best)});
},{passive:true});

$('#newsForm').addEventListener('submit',function(e){
  e.preventDefault();
  var em=($('#newsEmail').value||'').trim(),s=getSettings();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){$('#newsMsg').textContent='Entre une adresse e-mail valide.';return}
  var wd=String(s.whatsapp||'').replace(/\D/g,'');
  if(wd){
    window.open('https://wa.me/'+wd+'?text='+encodeURIComponent('Bonjour LEYTI, je souhaite rejoindre la newsletter avec : '+em),'_blank','noopener,noreferrer');
    $('#newsMsg').textContent='Redirection vers WhatsApp pour confirmer ton inscription.';
  }else{
    $('#newsMsg').textContent='Écris-nous à '+s.email+' pour être ajouté aux avant-premières.';
  }
  this.reset();
});

/* ---------- Panier complet (sans remise côté client falsifiable) ---------- */
function getCart(){try{return JSON.parse(localStorage.getItem(CART_KEY)||'[]')}catch(e){return []}}
function saveCart(c){try{localStorage.setItem(CART_KEY,JSON.stringify(c))}catch(e){}}
function cartLineInfo(l){
  if(l.pack){
    var k=packById(l.pack);
    if(!k)return {n:'Pack retiré',price:0,img:'',s:''};
    var im=k.img?resolveImg(k.img):resolveImg(((prodById((k.items||[])[0])||{}).imgs||[])[0]);
    return {n:k.n,price:packPrice(k),img:im,s:(l.sizes||[]).filter(Boolean).join(' · ')||(k.items||[]).length+' pièces'};
  }
  var p=prodById(l.id);
  if(!p)return {n:'Article retiré',price:0,img:'',s:l.s||''};
  return {n:p.n,price:+p.p||0,img:resolveImg((p.imgs||[])[0]),s:l.s||''};
}
function cartTotals(){
  var c=getCart(),s=0,n=0;
  c.forEach(function(l){s+=cartLineInfo(l).price*(+l.q||1);n+=+l.q||1});
  return {n:n,sub:s,tot:s};
}
function renderCart(){
  var c=getCart(),T=cartTotals(),cnt=$('#cartCnt');
  cnt.textContent=T.n;cnt.hidden=!T.n;
  var body=$('#cartBody'),foot=$('#cartFoot');
  if(!c.length){
    body.innerHTML='<p style="color:var(--taupe);text-align:center;padding:30px 0">Ton panier est vide.</p><a class="ly-btn" href="#boutique">Découvrir la boutique</a>';
    foot.innerHTML='';return;
  }
  body.innerHTML=c.map(function(l,i){
    var info=cartLineInfo(l);
    return '<div class="c-row">'+(info.img?'<img src="'+info.img+'" alt="'+esc(info.n)+'" width="64" height="85">':'<div class="img-box"></div>')+'<div><b>'+esc(info.n)+'</b><small>'+esc(info.s)+'</small><div class="qty"><button type="button" data-cq="'+i+'" data-d="-1" aria-label="Moins">−</button><span>'+l.q+'</span><button type="button" data-cq="'+i+'" data-d="1" aria-label="Plus">+</button></div><button class="c-rm" type="button" data-crm="'+i+'">Retirer</button></div><b>'+fmt(info.price*l.q)+'</b></div>';
  }).join('');
  foot.innerHTML='<div class="c-sum"><div><span>Sous-total (TTC)</span><span>'+fmt(T.sub)+'</span></div><div class="tot"><span>Total</span><span>'+fmt(T.tot)+'</span></div><a class="ly-btn" href="#commande">Passer la commande</a></div>';
}
function addToCart(id,size,qty){
  var c=getCart(),k=id+'|0|'+size,found=null;
  c.forEach(function(l){if(l.k===k)found=l});
  if(found)found.q+=qty;else c.push({k:k,id:+id,o:0,s:size,q:qty});
  saveCart(c);renderCart();
}
function addPackToCart(id,sizes,qty){
  var c=getCart(),k='pk'+id+'|'+sizes.join(','),found=null;
  c.forEach(function(l){if(l.k===k)found=l});
  if(found)found.q+=qty;else c.push({k:k,pack:+id,sizes:sizes,q:qty});
  saveCart(c);renderCart();
}
renderCart();

var _dlgRet=null;
function setBgInert(on){
  if(on&&document.activeElement&&document.activeElement.blur)document.activeElement.blur();
  ['#page','#sec-footer','#hdr'].forEach(function(sel){
    var el=$(sel);if(!el)return;
    if(on){el.setAttribute('aria-hidden','true');el.inert=true}
    else{el.removeAttribute('aria-hidden');el.inert=false}
  });
}
function openCart(){
  _dlgRet=document.activeElement;
  renderCart();$('#ov').hidden=false;$('#cartDrawer').hidden=false;
  setBgInert(true);
  var cl=$('#closeCart');if(cl)cl.focus();
}
function closeCart(){
  $('#ov').hidden=true;$('#cartDrawer').hidden=true;
  setBgInert(false);
  if(_dlgRet&&_dlgRet.focus)_dlgRet.focus();
}
$('#btnCart').addEventListener('click',openCart);
$('#closeCart').addEventListener('click',closeCart);
$('#ov').addEventListener('click',closeCart);

/* ---------- Vues pleine page (#pageView) ---------- */
var SHOP_ST={cat:'all',style:'',q:'',sort:'d'};
function setNavActive(name){
  $$('#pcNav a[data-nav]').forEach(function(a){a.classList.toggle('on',a.getAttribute('data-nav')===name)});
}
function showPage(html,title,navName,desc){
  closeCart();setMenu(false);
  $('#homeView').hidden=true;
  var pv=$('#pageView');pv.innerHTML=html;pv.hidden=false;
  document.body.classList.add('subpage-on');
  setNavActive(navName||'boutique');
  updateSeo(title+' · '+B.upper,desc||B.description);
  window.scrollTo(0,0);
}
function showHome(anchor){
  closeCart();setMenu(false);
  $('#pageView').hidden=true;$('#pageView').innerHTML='';
  $('#homeView').hidden=false;
  document.body.classList.remove('subpage-on');
  setNavActive(anchor==='sec-collections'?'collections':'accueil');
  updateSeo(B.upper+' — Streetwear '+B.city,B.description);
  if(window.ScrollTrigger)setTimeout(function(){window.ScrollTrigger.refresh()},60);
  if(anchor){
    var el=document.getElementById(anchor);
    if(el)setTimeout(function(){el.scrollIntoView({behavior:red?'auto':'smooth'})},80);
  }else window.scrollTo(0,0);
}

/* Page Boutique complète */
function renderShopGrid(){
  var g=$('#shGrid');if(!g)return;
  if(SHOP_ST.cat==='packs'){
    var ks=getPacks(),q=SHOP_ST.q.toLowerCase().trim();
    var kl=ks.filter(function(k){return !q||k.n.toLowerCase().indexOf(q)>-1});
    if(!kl.length){g.innerHTML='<p style="grid-column:1/-1;text-align:center;color:var(--taupe);padding:36px 0">Aucun pack disponible.</p>';return}
    g.innerHTML=kl.map(function(k){
      var im=k.img?resolveImg(k.img):resolveImg(((prodById((k.items||[])[0])||{}).imgs||[])[0]);
      return '<div class="sh-card"><a href="#pack-'+k.id+'"><div class="img-box">'+(im?imgAttrs(im,k.n,300,400,false):'')+'<span class="sh-badge">−'+Math.round((+k.off||0)*100)+'%</span></div><h3>'+esc(k.n)+'</h3><p>'+fmt(packPrice(k))+'</p></a></div>';
    }).join('');
    return;
  }
  var ps=getProducts(),q2=SHOP_ST.q.toLowerCase().trim();
  var list=ps.filter(function(p){
    if(SHOP_ST.cat!=='all'&&p.c!==SHOP_ST.cat)return false;
    if(SHOP_ST.style&&(!Array.isArray(p.s)||p.s.indexOf(SHOP_ST.style)<0))return false;
    if(q2&&(p.n+' '+(p.d||'')+' '+(CAT.CATS[p.c]||'')).toLowerCase().indexOf(q2)<0)return false;
    return true;
  });
  if(SHOP_ST.sort==='a')list.sort(function(a,b){return a.p-b.p});
  if(SHOP_ST.sort==='z')list.sort(function(a,b){return b.p-a.p});
  if(!list.length){g.innerHTML='<p style="grid-column:1/-1;text-align:center;color:var(--taupe);padding:36px 0">Aucun article trouvé.</p>';return}
  g.innerHTML=list.map(function(p){
    var im=resolveImg((p.imgs||[])[0]);
    return '<div class="sh-card"><a href="#produit-'+p.id+'"><div class="img-box">'+(im?imgAttrs(im,p.n,300,400,false):'')+(p.stock===0?'<span class="sh-badge">Épuisé</span>':p.b?'<span class="sh-badge">'+esc(p.b)+'</span>':'')+'</div><h3>'+esc(p.n)+'</h3><p>'+fmt(p.p)+'</p></a>'+(p.stock===0?'':'<button class="sh-plus" type="button" data-qadd="'+p.id+'" aria-label="Ajouter '+esc(p.n)+'">+</button>')+'</div>';
  }).join('');
}

function pageShop(opts){
  SHOP_ST.cat=(opts&&opts.cat)||'all';
  SHOP_ST.style=(opts&&opts.style)||'';
  SHOP_ST.q=(opts&&opts.q)||'';
  var title='Toute la boutique',sub='Toutes les pièces '+B.display+' disponibles à Dakar.';
  if(SHOP_ST.cat==='packs'){title='Packs & Combos';sub='Des tenues complètes vendues ensemble à tarif réduit.';}
  else if(SHOP_ST.cat!=='all'&&CAT.CATS[SHOP_ST.cat]){title=CAT.CATS[SHOP_ST.cat];sub=(CAT.CATD&&CAT.CATD[SHOP_ST.cat])||sub;}
  else if(SHOP_ST.style&&CAT.STY[SHOP_ST.style]){title='Collection '+CAT.STY[SHOP_ST.style][0];sub=CAT.STY[SHOP_ST.style][1];}
  var cats=Object.keys(CAT.CATS||{}),stys=Object.keys(CAT.STY||{});
  var html='<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><span>'+esc(title)+'</span></div>'
    +'<div class="pg-head"><h1>'+esc(title)+'</h1><p>'+esc(sub)+'</p></div>'
    +'<div class="sh-bar"><label class="sr-only" for="shSearch">Rechercher une pièce</label><input class="sh-search" id="shSearch" type="search" placeholder="Rechercher une pièce…" value="'+esc(SHOP_ST.q)+'"><select class="sh-sort" id="shSort" aria-label="Trier"><option value="d">Nouveautés</option><option value="a">Prix croissant</option><option value="z">Prix décroissant</option></select></div>'
    +'<div class="sh-chips"><button class="sh-chip'+(SHOP_ST.cat==='all'&&!SHOP_ST.style?' on':'')+'" data-scat="all">Tout</button>'
    +cats.map(function(k){return '<button class="sh-chip'+(SHOP_ST.cat===k?' on':'')+'" data-scat="'+k+'">'+esc(CAT.CATS[k])+'</button>'}).join('')
    +'<button class="sh-chip'+(SHOP_ST.cat==='packs'?' on':'')+'" data-scat="packs">Packs</button>'
    +stys.map(function(k){return '<button class="sh-chip'+(SHOP_ST.style===k?' on':'')+'" data-ssty="'+k+'">'+esc(CAT.STY[k][0])+'</button>'}).join('')
    +'</div><div class="wr-wrap" id="wrWrap"><div class="wr-bar"></div><div class="wr-rail" id="wrRail"></div><div class="wr-cap" id="wrCap"></div></div><div class="sh-grid" id="shGrid"></div>';
  showPage(html,title,'boutique',sub);
  $('#shSort').value=SHOP_ST.sort;
  initWardrobeRail();
  renderShopGrid();
}

function initWardrobeRail(){
  var rail=$('#wrRail'),cap=$('#wrCap');if(!rail||!cap)return;
  var items=getProducts().filter(function(p){return p.c==='ensembles'||p.c==='hauts'}).slice(0,9);
  if(!items.length)return;
  rail.innerHTML=items.map(function(p,i){
    var im=resolveImg((p.imgs||[])[0]);
    return '<a class="wr-item'+(i===Math.floor(items.length/2)?' act':'')+'" href="#produit-'+p.id+'" data-wri="'+i+'">'
      +'<span class="wr-hook" aria-hidden="true"></span>'
      +'<div class="wr-card"><div class="wr-side"></div><div class="wr-front">'+(im?imgAttrs(im,p.n,160,210,false):'')+'</div></div></a>';
  }).join('');
  var els=$$('.wr-item',rail),st=els.map(function(el,i){return{el:el,side:el.querySelector('.wr-side'),front:el.querySelector('.wr-front'),p:i===Math.floor(items.length/2)?1:0}});
  var activeIdx=Math.floor(items.length/2);
  function updCap(){var pr=items[activeIdx];if(pr)cap.innerHTML='<b>'+esc(pr.n)+'</b><span>'+fmt(pr.p)+'</span>'}
  updCap();
  els.forEach(function(el,i){
    el.addEventListener('pointerenter',function(){activeIdx=i;els.forEach(function(x,k){x.classList.toggle('act',k===i)});updCap()});
    el.addEventListener('focus',function(){activeIdx=i;els.forEach(function(x,k){x.classList.toggle('act',k===i)});updCap()});
  });
  (function tick(){
    if(!document.body.contains(rail))return;
    st.forEach(function(it,i){
      var target=i===activeIdx?1:0;
      it.p+=(target-it.p)*(red?1:0.12);
      var e=Math.max(0,Math.min(1,it.p)),dir=i<activeIdx?-1:1;
      it.side.style.transform='rotateY('+(dir*e*75)+'deg)';
      it.side.style.opacity=(1-e).toFixed(2);
      it.front.style.transform='rotateY('+((1-e)*dir*-75)+'deg) scale('+(0.88+e*0.14).toFixed(3)+')';
      it.front.style.opacity=(0.15+e*0.85).toFixed(2);
    });
    if(!red)requestAnimationFrame(tick);
  })();
}

/* Page Fiche Produit complète + JSON-LD Product */
var CUR_PROD={id:0,s:'',q:1};
function injectProductLd(p,img){
  var el=$('#ldProd');if(el)el.remove();
  var sc=document.createElement('script');sc.type='application/ld+json';sc.id='ldProd';
  sc.textContent=JSON.stringify({
    '@context':'https://schema.org','@type':'Product',name:p.n,description:p.d||B.description,
    image:img?['https://papy911.github.io/leyti/'+img]:undefined,
    brand:{'@type':'Brand',name:B.upper},
    offers:{'@type':'Offer',priceCurrency:'XOF',price:p.p,availability:p.stock===0?'https://schema.org/OutOfStock':'https://schema.org/InStock'}
  });
  document.head.appendChild(sc);
}
function pageProduct(id){
  var p=prodById(id);if(!p){location.hash='#boutique';return}
  var ss=sizesOf(p);
  CUR_PROD={id:p.id,s:ss.length===1?ss[0]:'',q:1};
  var imgs=(p.imgs&&p.imgs.length)?p.imgs.map(resolveImg).filter(Boolean):[];
  injectProductLd(p,imgs[0]);
  var sim=getProducts().filter(function(x){return x.id!==p.id&&x.c===p.c}).slice(0,4);
  if(sim.length<4)sim=sim.concat(getProducts().filter(function(x){return x.id!==p.id&&x.c!==p.c}).slice(0,4-sim.length));
  var html='<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><a href="#boutique">Boutique</a><span>›</span><a href="#'+esc(p.c)+'">'+esc(CAT.CATS[p.c]||p.c)+'</a><span>›</span><span>'+esc(p.n)+'</span></div>'
    +'<div class="pd-wrap"><div class="pd-gal"><div class="pd-main" id="pdMain">'+(imgs[0]?imgAttrs(imgs[0],p.n,600,800,false):'')+'</div>'
    +(imgs.length>1?'<div class="pd-thumbs">'+imgs.map(function(u,i){return '<button type="button" class="'+(i?'':'on')+'" data-pthumb="'+i+'" aria-label="Vue '+(i+1)+'"><img src="'+u+'" alt="'+esc(p.n)+'"></button>'}).join('')+'</div>':'')
    +'</div><div class="pd-info"><h1>'+esc(p.n)+'</h1>'
    +'<p class="pd-price">'+fmt(p.p)+' <small style="font-size:12px;color:var(--taupe)">TTC</small></p>'
    +'<p class="pd-desc">'+esc(p.d||'')+'</p>'
    +'<span class="pd-lbl">'+(p.c==='chaussures'?'Pointure':'Taille')+' <span id="pdSzL">'+(CUR_PROD.s?'· '+CUR_PROD.s:'')+'</span></span>'
    +'<div class="sz-row">'+ss.map(function(s){return '<button type="button" class="sz-btn'+(CUR_PROD.s===s?' on':'')+'" data-psz="'+esc(s)+'">'+esc(s)+'</button>'}).join('')+'</div>'
    +'<p class="pd-err" id="pdErr" role="alert"></p>'
    +'<span class="pd-lbl">Quantité</span><div class="qty"><button type="button" data-pq="-1" aria-label="Diminuer">−</button><span id="pdQ">1</span><button type="button" data-pq="1" aria-label="Augmenter">+</button></div>'
    +'<div class="pd-acts">'+(p.stock===0?'<button class="ly-btn" type="button" disabled>Épuisé</button>':'<button class="ly-btn" type="button" id="pdAdd">Ajouter au panier</button><button class="ly-btn o" type="button" id="pdBuy">Acheter maintenant</button>')+'</div>'
    +'</div></div>'
    +(sim.length?'<div style="margin-top:54px"><div class="pg-head"><h2 style="font:500 28px/1.1 var(--serif);color:var(--bordeaux);margin:0">Vous aimerez aussi</h2></div><div class="sh-grid">'+sim.map(function(x){var im=resolveImg((x.imgs||[])[0]);return '<div class="sh-card"><a href="#produit-'+x.id+'"><div class="img-box">'+(im?imgAttrs(im,x.n,300,400,false):'')+'</div><h3>'+esc(x.n)+'</h3><p>'+fmt(x.p)+'</p></a></div>'}).join('')+'</div></div>':'');
  showPage(html,p.n,'boutique',p.d||p.n);
}

/* Page Pack complète */
function pagePack(id){
  var k=packById(id);if(!k){location.hash='#packs';return}
  var im=k.img?resolveImg(k.img):resolveImg(((prodById((k.items||[])[0])||{}).imgs||[])[0]);
  var items=(k.items||[]).map(prodById).filter(Boolean);
  var html='<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><a href="#packs">Packs</a><span>›</span><span>'+esc(k.n)+'</span></div>'
    +'<div class="pd-wrap"><div class="pd-gal"><div class="pd-main">'+(im?imgAttrs(im,k.n,600,800,false):'')+'</div></div>'
    +'<div class="pd-info"><h1>'+esc(k.n)+'</h1><p class="pd-price">'+fmt(packPrice(k))+'</p>'
    +'<p class="pd-desc">'+esc(k.d||'')+'</p>'
    +'<span class="pd-lbl">Taille de chaque pièce</span>'
    +items.map(function(p){var ss=sizesOf(p);return '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid rgba(90,26,31,.15)"><span>'+esc(p.n)+'</span><select class="sh-sort pk-sz" aria-label="Taille '+esc(p.n)+'">'+(ss.length===1?'<option value="'+ss[0]+'">'+ss[0]+'</option>':'<option value="">Choisir</option>'+ss.map(function(s){return '<option>'+s+'</option>'}).join(''))+'</select></div>'}).join('')
    +'<p class="pd-err" id="pdErr" role="alert"></p>'
    +'<div class="pd-acts"><button class="ly-btn" type="button" data-pkadd="'+k.id+'">Ajouter le pack au panier</button></div></div></div>';
  showPage(html,k.n,'boutique',k.d||k.n);
}

/* Page Commande complète avec transmission réelle WhatsApp */
function pageCheckout(){
  var c=getCart();
  if(!c.length){
    showPage('<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><span>Commande</span></div><div class="co-ok"><h1>Ton panier est vide</h1><p style="color:var(--taupe);margin:10px 0 22px">Découvre nos collections et ajoute des pièces avant de commander.</p><a class="ly-btn" href="#boutique" style="max-width:260px;margin:0 auto">Voir la boutique</a></div>','Commande','boutique');
    return;
  }
  var s=getSettings(),T=cartTotals();
  var linesHtml=c.map(function(l){var info=cartLineInfo(l);return '<div class="c-row">'+(info.img?'<img src="'+info.img+'" alt="'+esc(info.n)+'" width="64" height="85">':'<div></div>')+'<div><b>'+esc(info.n)+'</b><small>'+esc(info.s)+' · x'+l.q+'</small></div><b>'+fmt(info.price*l.q)+'</b></div>'}).join('');
  var html='<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><a href="#boutique">Boutique</a><span>›</span><span>Commande</span></div>'
    +'<div class="pg-head"><h1>Finaliser la commande</h1><p>Livraison rapide à Dakar et dans tout le Sénégal. Prix TTC en FCFA.</p></div>'
    +'<div class="co-grid"><form class="co-form" id="coForm">'
    +'<label>Nom complet *<input id="coName" required minlength="2" maxlength="80" autocomplete="name"></label>'
    +'<label>Téléphone Sénégal * (ex: +221 77 123 45 67)<input id="coPhone" type="tel" required minlength="9" maxlength="25" autocomplete="tel"></label>'
    +'<label>Adresse de livraison *<input id="coAddr" required minlength="3" maxlength="160" autocomplete="street-address"></label>'
    +'<label>Ville<input id="coCity" required maxlength="60" value="Dakar"></label>'
    +'<label>Zone de livraison<select id="coZone">'+(s.zones||[]).map(function(z){return '<option value="'+esc(z.id)+'" data-fee="'+(+z.fee||0)+'">'+esc(z.name)+' (+'+fmt(z.fee||0)+')</option>'}).join('')+'</select></label>'
    +'<label>Moyen de paiement<select id="coPay">'+(s.pays||[]).map(function(m){return '<option value="'+esc(m)+'">'+esc(m)+'</option>'}).join('')+'</select></label>'
    +'<p class="news-consent" style="text-align:left;margin:4px 0">En validant, tu acceptes nos <a href="cgv.html">CGV</a> et notre <a href="confidentialite.html">politique de confidentialité</a>.</p>'
    +'<button class="ly-btn" type="submit">Envoyer la commande sur WhatsApp</button></form>'
    +'<div class="co-box">'+linesHtml+'<div class="c-sum" style="margin-top:10px"><div><span>Sous-total (TTC)</span><span>'+fmt(T.sub)+'</span></div>'
    +'<div><span>Livraison</span><span id="coFee">—</span></div><div class="tot"><span>Total à payer</span><span id="coTot">'+fmt(T.tot)+'</span></div></div></div></div>';
  showPage(html,'Commande','boutique');
  function updFee(){
    var sel=$('#coZone'),opt=sel&&sel.options[sel.selectedIndex],fee=opt?+opt.getAttribute('data-fee')||0:0;
    $('#coFee').textContent=fee?fmt(fee):'Gratuite';
    $('#coTot').textContent=fmt(T.tot+fee);
  }
  updFee();
  $('#coZone').addEventListener('change',updFee);
  $('#coForm').addEventListener('submit',submitOrder);
}

var _lastOrder=0;
function submitOrder(e){
  e.preventDefault();
  if(Date.now()-_lastOrder<3000){toast('Envoi en cours…');return}
  var c=getCart();if(!c.length)return;
  var nm=$('#coName').value.trim(),ph=$('#coPhone').value.trim(),ad=$('#coAddr').value.trim(),ct=$('#coCity').value.trim();
  var digits=ph.replace(/\D/g,'');
  if(nm.length<2||digits.length<9||ad.length<3){toast('Vérifie ton nom, téléphone (+221 7X…) et adresse.');return}
  _lastOrder=Date.now();
  var s=getSettings(),T=cartTotals(),sel=$('#coZone'),opt=sel&&sel.options[sel.selectedIndex];
  var zoneId=sel?sel.value:'',zoneNm=opt?opt.textContent:'',fee=opt?+opt.getAttribute('data-fee')||0:0;
  var no='LY-'+Math.floor(100000+Math.random()*899999);
  var lines=c.map(function(l){var info=cartLineInfo(l);return {id:l.id||null,pack:l.pack||null,n:info.n,s:info.s,q:Math.max(1,Math.min(50,+l.q||1)),pr:info.price}});
  var summary='Nouvelle commande LEYTI '+no+'\nClient: '+nm+'\nTél: '+ph+'\nAdresse: '+ad+', '+ct+' ('+zoneNm+')\nPaiement: '+$('#coPay').value+'\nArticles:\n'+lines.map(function(l){return '- '+l.q+'x '+l.n+(l.s?' ('+l.s+')':'')+' : '+fmt(l.pr*l.q)}).join('\n')+'\nTotal TTC + livraison: '+fmt(T.tot+fee);
  var wd=String(s.whatsapp||'').replace(/\D/g,'');
  var waUrl='https://wa.me/'+(wd||'221770000000')+'?text='+encodeURIComponent(summary);
  var w=window.open(waUrl,'_blank','noopener,noreferrer');
  try{
    var db=getDB();if(!Array.isArray(db.orders))db.orders=[];
    db.orders.push({no:no,name:nm,phone:ph,address:ad,city:ct,pay:$('#coPay').value,lines:lines,sub:T.sub,disc:0,discp:0,total:T.tot,status:'nouvelle',paid:false,at:Date.now(),ship:{st:'attente',zone:zoneId,fee:fee,driver:'',eta:'',track:'',hist:[{st:'attente',at:Date.now()}]}});
    localStorage.setItem(DB_KEY,JSON.stringify(db));
  }catch(err){}
  saveCart([]);renderCart();
  $('#pageView').innerHTML='<div class="co-ok"><h1 style="font-family:var(--serif);font-size:34px;color:var(--bordeaux);margin:0 0 8px">Merci <span class="serif-it">'+esc(nm)+'</span></h1><p>Récapitulatif <b>'+esc(no)+'</b> prêt · <b>'+fmt(T.tot+fee)+'</b></p><p style="color:var(--taupe);font-size:13.5px;margin:12px 0 22px">'+(w?'Ta commande a été ouverte dans WhatsApp pour confirmation directe avec la boutique.':'Clique ci-dessous pour finaliser l\'envoi sur WhatsApp :')+'</p><div style="display:grid;gap:10px;max-width:290px;margin:0 auto"><a class="ly-btn" href="'+waUrl+'" target="_blank" rel="noopener noreferrer">Envoyer sur WhatsApp</a><a class="ly-btn o" href="#boutique">Continuer mes achats</a></div></div>';
  window.scrollTo(0,0);
}

/* Pages À propos & Contact complètes */
function pageInfo(tab){
  var s=getSettings();
  if(tab==='about'){
    showPage('<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><span>À propos</span></div>'
      +'<div class="pg-head"><h1>À propos de <span class="serif-it">'+esc(B.display)+'</span></h1><p>Streetwear africain premium entre Dakar et le monde.</p></div>'
      +'<div class="co-box" style="max-width:780px"><h2 style="font-family:var(--serif);font-size:28px;color:var(--bordeaux);margin:0 0 12px">Une démarche. Une allure. Un mouvement.</h2><p>'+esc(B.display)+' conçoit des pièces fortes en séries courtes : ensembles structurés, t-shirts graphiques, vestes tailleur, chaussures et accessoires pensés pour composer une tenue complète.</p><p style="color:var(--taupe)">Collections actuelles : Trajectoire, Horizon 26, Cineraria et Mbëkk Mi.</p><div style="margin-top:20px;display:flex;gap:12px;flex-wrap:wrap"><a class="ly-btn" style="width:auto" href="#boutique">Découvrir la boutique</a><a class="ly-btn o" style="width:auto" href="#contact">Nous contacter</a></div></div>','À propos','apropos');
  }else{
    showPage('<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><span>Contact</span></div>'
      +'<div class="pg-head"><h1>Contact</h1><p>Une question sur une taille, une livraison ou une pièce ? Écris-nous.</p></div>'
      +'<div class="co-grid"><form class="co-form" id="infoForm"><label>Nom *<input id="inName" required minlength="2"></label><label>E-mail *<input id="inMail" type="email" required></label><label>Message *<textarea id="inBody" rows="4" required minlength="5"></textarea></label><p class="news-consent" style="text-align:left;margin:0">Données traitées selon notre <a href="confidentialite.html">politique de confidentialité</a>.</p><button class="ly-btn" type="submit">Envoyer via WhatsApp / E-mail</button><p id="infoMsg" style="color:var(--bordeaux);font-weight:600" role="status" aria-live="polite"></p></form>'
      +'<div class="co-box"><p><b>Adresse :</b> '+esc(s.address)+'</p><p><b>E-mail :</b> <a href="mailto:'+esc(s.email)+'">'+esc(s.email)+'</a></p><p><b>Téléphone :</b> '+esc(s.phone)+'</p></div></div>','Contact','contact');
    $('#infoForm').addEventListener('submit',function(ev){
      ev.preventDefault();
      var txt='Message de '+$('#inName').value.trim()+' ('+$('#inMail').value.trim()+') :\n'+$('#inBody').value.trim();
      var wd=String(s.whatsapp||'').replace(/\D/g,'');
      if(wd)window.open('https://wa.me/'+wd+'?text='+encodeURIComponent(txt),'_blank','noopener,noreferrer');
      $('#infoMsg').textContent='Message préparé pour envoi direct.';this.reset();
    });
  }
}

/* ---------- Menu burger ---------- */
var md=$('#menuDrawer'),bm=$('#btnMenu'),_menuRet=null;
function setMenu(open){
  if(open)_menuRet=document.activeElement;
  md.hidden=!open;md.classList.toggle('on',open);bm.setAttribute('aria-expanded',String(open));
  setBgInert(open);
  if(open){var cl=$('#closeMenu');if(cl)cl.focus()}
  else if(_menuRet&&_menuRet.focus)_menuRet.focus();
}
bm.addEventListener('click',function(){setMenu(true)});
$('#closeMenu').addEventListener('click',function(){setMenu(false)});
$$('#menuDrawer a').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});

/* Page Collections Privée */
function pageCollections(){
  var rares=getProducts().filter(function(p){
    return p.b==='Pièce unique'||p.b==='Best-seller'||p.p>=58000;
  }).sort(function(a,b){return b.p-a.p}).slice(0,9);
  if(!rares.length)rares=getProducts().slice().sort(function(a,b){return b.p-a.p}).slice(0,6);
  var cards=rares.map(function(p,i){
    var im=resolveImg((p.imgs||[])[0]);
    var num=(i+1)<10?'0'+(i+1):String(i+1),tag=p.b?p.b:'Édition rare';
    return '<a class="wall-pin" href="#produit-'+p.id+'"><span class="wall-tape" aria-hidden="true"></span><div class="wall-img">'+(im?imgAttrs(im,p.n,300,400,false):'')+'</div><div class="wall-cap"><div class="wall-meta"><span>Archive N° '+num+'</span><span>'+esc(tag)+'</span></div><h2>'+esc(p.n)+'</h2><span class="wall-pr">'+fmt(p.p)+'</span></div></a>';
  }).join('');
  var html='<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><span>Collections Privées</span></div>'
    +'<div class="wall-hero"><small>Salon Privé · Séries Limitées</small><h1>Les Pièces d\'Exception <span class="serif-it">'+esc(B.display)+'</span></h1><p>Une sélection exclusive réservée aux amateurs de coupes rares, matières nobles et éditions numérotées.</p></div>'
    +'<div class="wall-board"><div class="wall-grid">'+cards+'</div></div>'
    +'<div style="text-align:center;margin-top:34px"><a class="ly-btn o" style="width:auto;padding:0 28px" href="#boutique">Voir toute la boutique</a></div>';
  showPage(html,'Collections Privées','collections');
}

/* ---------- Routeur principal par hash ---------- */
var COL_STYLES={trajectoire:'classique','horizon-26':'casual',cineraria:'ceremonie','mbekk-mi':'soiree'};
function renderRoute(){
  var h=(location.hash||'').slice(1);
  if(!h||h==='accueil'||h==='sec-hero'){showHome('');return}
  if(h.indexOf('sec-')===0){showHome(h);return}
  if(h==='collections')pageCollections();
  else if(h==='boutique')pageShop({cat:'all',style:''});
  else if(CAT.CATS&&CAT.CATS[h])pageShop({cat:h});
  else if(h==='packs')pageShop({cat:'packs'});
  else if(h.indexOf('collection-')===0){var st=COL_STYLES[h.slice(11)]||'';pageShop({cat:'all',style:st});}
  else if(h==='apropos')pageInfo('about');
  else if(h==='contact')pageInfo('contact');
  else if(h==='commande')pageCheckout();
  else if(h.indexOf('produit-')===0)pageProduct(+h.slice(8));
  else if(h.indexOf('pack-')===0)pagePack(+h.slice(5));
  else showHome('');
}
window.addEventListener('hashchange',renderRoute);

/* ---------- Délégation d'événements globale ---------- */
document.addEventListener('click',function(e){
  var qa=e.target.closest('[data-qadd]');if(qa){e.preventDefault();var qp=prodById(+qa.getAttribute('data-qadd'));if(qp){var qss=sizesOf(qp);if(qss.length===1){addToCart(qp.id,qss[0],1);toast('Ajouté au panier');openCart()}else location.hash='#produit-'+qp.id}return}
  var sc=e.target.closest('[data-scat]');if(sc){SHOP_ST.cat=sc.getAttribute('data-scat');SHOP_ST.style='';$$('.sh-chip').forEach(function(b){b.classList.toggle('on',b===sc)});renderShopGrid();return}
  var ss=e.target.closest('[data-ssty]');if(ss){SHOP_ST.style=ss.getAttribute('data-ssty');SHOP_ST.cat='all';$$('.sh-chip').forEach(function(b){b.classList.toggle('on',b===ss)});renderShopGrid();return}
  var pt=e.target.closest('[data-pthumb]');if(pt){var im=pt.querySelector('img');if(im)$('#pdMain').innerHTML='<img src="'+im.src+'" alt="">';$$('.pd-thumbs button').forEach(function(b){b.classList.toggle('on',b===pt)});return}
  var pz=e.target.closest('[data-psz]');if(pz){CUR_PROD.s=pz.getAttribute('data-psz');$$('.sz-btn').forEach(function(b){b.classList.toggle('on',b===pz)});$('#pdSzL').textContent='· '+CUR_PROD.s;$('#pdErr').textContent='';return}
  var pq=e.target.closest('[data-pq]');if(pq){CUR_PROD.q=Math.max(1,CUR_PROD.q+ +pq.getAttribute('data-pq'));$('#pdQ').textContent=CUR_PROD.q;return}
  var pka=e.target.closest('[data-pkadd]');if(pka){var vals=$$('.pk-sz').map(function(s){return s.value});if(vals.indexOf('')>-1){$('#pdErr').textContent='Choisis la taille de chaque pièce.';return}addPackToCart(+pka.getAttribute('data-pkadd'),vals,1);toast('Pack ajouté au panier');openCart();return}
  if(e.target.id==='pdAdd'||e.target.id==='pdBuy'){
    if(!CUR_PROD.s){$('#pdErr').textContent='Choisis une taille.';return}
    addToCart(CUR_PROD.id,CUR_PROD.s,CUR_PROD.q);
    if(e.target.id==='pdBuy'){location.hash='#commande'}else{toast('Ajouté au panier');openCart()}
    return;
  }
  var cq=e.target.closest('[data-cq]');if(cq){var c=getCart(),i=+cq.getAttribute('data-cq');if(c[i]){c[i].q=Math.max(1,c[i].q+ +cq.getAttribute('data-d'));saveCart(c);renderCart()}return}
  var crm=e.target.closest('[data-crm]');if(crm){var c2=getCart();c2.splice(+crm.getAttribute('data-crm'),1);saveCart(c2);renderCart();return}
});
document.addEventListener('input',function(e){if(e.target.id==='shSearch'){SHOP_ST.q=e.target.value;renderShopGrid()}});
document.addEventListener('change',function(e){if(e.target.id==='shSort'){SHOP_ST.sort=e.target.value;renderShopGrid()}});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){if(!md.hidden)setMenu(false);if(!$('#cartDrawer').hidden)closeCart()}
});

window.addEventListener('storage',function(e){
  if(e.key===DB_KEY){applyDynamicSettings();renderHomeProducts();renderCart();if(!$('#pageView').hidden&&$('#shGrid'))renderShopGrid()}
  if(e.key===CART_KEY)renderCart();
});

/* ---------- Barre de progression droite ---------- */
window.addEventListener('scroll',function(){
  var max=Math.max(1,document.documentElement.scrollHeight-window.innerHeight);
  $('#rprog').style.transform='scaleY('+Math.min(1,(window.scrollY||0)/max).toFixed(4)+')';
},{passive:true});

/* ---------- Lenis + GSAP ScrollTrigger ---------- */
function initAnimations(){
  if(red||!window.gsap||!window.ScrollTrigger)return;
  var gsap=window.gsap,ST=window.ScrollTrigger;
  gsap.registerPlugin(ST);

  if(window.Lenis){
    var lenis=new window.Lenis({lerp:0.075,wheelMultiplier:0.9,smoothWheel:true});
    lenis.on('scroll',ST.update);
    gsap.ticker.add(function(t){lenis.raf(t*1000)});
    gsap.ticker.lagSmoothing(0);
  }

  var isPC=window.innerWidth>=960;
  var maskH=isPC?Math.min(310,Math.max(200,Math.round(window.innerWidth*0.22))):96;
  var padX=isPC?24:16;
  var heroTl=gsap.timeline({scrollTrigger:{trigger:'#sec-hero',start:'top top',end:'bottom bottom',scrub:1}});
  heroTl
    .to(['#heroBot','#heroDots'],{opacity:0,y:10,duration:0.16,ease:'power2.out'},0)
    .to('#heroBlinds i',{scaleX:1,opacity:1,stagger:0.025,duration:0.22,ease:'power2.inOut'},0.06)
    .fromTo('#heroFrame',{clipPath:'inset(0% 0px 0% 0px)'},{clipPath:'inset(calc(100% - '+maskH+'px) '+padX+'px 0px '+padX+'px)',duration:0.46,ease:'power2.inOut'},0.16)
    .fromTo('#heroMask',{opacity:0,scaleY:1.38},{opacity:1,scaleY:1,duration:0.3,ease:'power2.out'},0.34)
    .to('#heroBlinds i',{scaleX:0,opacity:0,stagger:0.02,duration:0.2,ease:'power2.out'},0.44);

  ST.create({trigger:'#sec-hero',start:'48% top',onEnter:function(){$('#hdr').classList.add('on')},onLeaveBack:function(){$('#hdr').classList.remove('on')}});
  gsap.fromTo('.col-head',{y:26,opacity:0.4},{y:0,opacity:1,ease:'none',scrollTrigger:{trigger:'#sec-collections',start:'top 92%',end:'top 55%',scrub:0.8}});

  $$('#colGrid .col-card, #newGridTop .prod-card, #newGridBot .prod-card, #cinGrid .cin-card').forEach(function(card,i){
    var wipe=card.querySelector('.wipe'),im=card.querySelector('img,video');
    if(wipe)gsap.to(wipe,{scaleX:0,duration:0.95,delay:(i%2)*0.08,ease:'expo.inOut',scrollTrigger:{trigger:card,start:'top 86%',once:true}});
    if(im)gsap.fromTo(im,{scale:1.14},{scale:1,duration:0.95,delay:(i%2)*0.08,ease:'power3.out',scrollTrigger:{trigger:card,start:'top 86%',once:true}});
    if(card.classList.contains('r')&&!isPC)gsap.to(card,{y:-18,ease:'none',scrollTrigger:{trigger:card,start:'top bottom',end:'bottom top',scrub:0.8}});
  });

  gsap.from('.man-line',{yPercent:110,duration:0.85,stagger:0.14,ease:'expo.out',scrollTrigger:{trigger:'#sec-manifesto',start:'top 80%',once:true}});
  gsap.to('#manLines',{y:-20,ease:'none',scrollTrigger:{trigger:'#sec-manifesto',start:'top bottom',end:'bottom top',scrub:0.8}});
  $$('.draw-oval, .draw-arr').forEach(function(el){
    gsap.to(el,{strokeDashoffset:0,duration:1.15,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}});
  });
  if(!isPC)gsap.from('.cin-stair',{yPercent:110,duration:0.85,stagger:0.12,ease:'expo.out',scrollTrigger:{trigger:'#cinStairs',start:'top 85%',once:true}});
}

window.addEventListener('DOMContentLoaded',function(){initAnimations();renderRoute()});
window.addEventListener('load',function(){if(window.ScrollTrigger)window.ScrollTrigger.refresh()});

/* ---------- Ouverture secrète (5 clics rapides sur le logo LEYTI ou Ctrl+Shift+L) ---------- */
(function(){
  var taps=0,t0=0,target=['adm','in.ht','ml'].join('');
  function goSecret(){location.href=target}
  ['.hdr-brand','.ftr-stamp'].forEach(function(sel){
    var el=$(sel);if(!el)return;
    el.addEventListener('click',function(e){
      var now=Date.now();
      taps=(now-t0<1500)?taps+1:1;
      t0=now;
      if(taps>=5){e.preventDefault();taps=0;goSecret()}
    });
  });
  document.addEventListener('keydown',function(e){
    if(e.ctrlKey&&e.shiftKey&&(e.key==='L'||e.key==='l')){e.preventDefault();goSecret()}
  });
})();
})();
