/* LEYTI — Vitrine éditoriale, routage SPA pleine page et logique e-commerce synchronisée avec admin.html */
(function(){
'use strict';
var D=window.LEYTI_DATA;if(!D)return;
var B=D.brand,CAT=window.AICHI||{CATS:{},STY:{},DP:[],DPK:[],BI:{}};
var DB_KEY='aichi-db',CART_KEY='aichi-cart';
var $=function(s,r){return (r||document).querySelector(s)};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var fmt=function(n){return Math.round(n||0).toLocaleString('fr-FR').replace(/[\u202f\u00a0]/g,' ')+' FCFA'};
var red=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Couche données synchronisée avec admin.html ---------- */
var DEF_SET={
  announce:'',announceOn:true,discount:10,
  email:'contact@leyti.sn',phone:'+221 XX XXX XX XX',address:'Dakar, Sénégal',
  whatsapp:'',instagram:'',tiktok:'',
  pays:['Wave','Orange Money','Free Money','Carte bancaire','À la livraison'],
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
  try{return localStorage.getItem('aichi-img-'+id)||''}catch(e){return ''}
}
function sizesOf(p){
  if(!p)return ['S','M','L','XL'];
  return p.c==='chaussures'?['40','41','42','43','44','45']:(p.c==='montres'||p.c==='accessoires')?['Taille unique']:['S','M','L','XL','XXL'];
}
function toast(m){
  var t=$('#lyToast');if(!t)return;
  t.textContent=m;t.classList.add('on');clearTimeout(toast._t);
  toast._t=setTimeout(function(){t.classList.remove('on')},2200);
}

/* ---------- Marque, Annonce & Footer dynamique ---------- */
document.title=B.upper+' — Streetwear '+B.city;
var metaD=$('meta[name="description"]');if(metaD)metaD.content=B.description;
$$('.b-upper').forEach(function(el){el.textContent=B.upper});
$$('.b-disp').forEach(function(el){el.textContent=B.display});

function applyDynamicSettings(){
  var s=getSettings(),disc=Math.min(90,Math.max(0,+s.discount||0));
  var ann=$('#annBar');
  if(ann){
    ann.textContent=(s.announce||'').trim()||(disc>0?'Moins '+disc+'% sur tout le site · Livraison rapide à Dakar':'Livraison rapide · Paiement sécurisé');
    ann.hidden=s.announceOn===false;
  }
  var fc=$('#ftrContact'),fp=$('#ftrPays');
  if(fc)fc.innerHTML='<p>'+esc(s.address)+'</p><p>'+esc(s.phone)+'</p><p>'+esc(s.email)+'</p>';
  if(fp)fp.innerHTML=(s.pays||[]).map(function(m){return '<span>'+esc(m)+'</span>'}).join('');
  var wd=String(s.whatsapp||'').replace(/\D/g,'');
  var ig=$('#socIg'),tt=$('#socTt'),wa=$('#socWa'),tl=$('#socTel');
  if(ig&&/^https:\/\//i.test(s.instagram||'')){ig.href=s.instagram;ig.target='_blank';ig.rel='noopener noreferrer'}
  if(tt&&/^https:\/\//i.test(s.tiktok||'')){tt.href=s.tiktok;tt.target='_blank';tt.rel='noopener noreferrer'}
  if(wa&&wd){wa.href='https://wa.me/'+wd;wa.target='_blank';wa.rel='noopener noreferrer'}
  if(tl&&s.phone){tl.href='tel:'+s.phone.replace(/[^\d+]/g,'')}
}
applyDynamicSettings();

/* ---------- Rendu des sections de la page d'accueil ---------- */
function lazyImg(src,alt,w,h){
  if(!src)return '<div class="img-box" style="aspect-ratio:'+(w||3)+'/'+(h||4)+'" aria-label="'+esc(alt)+'"><span class="wipe" aria-hidden="true"></span></div>';
  return '<div class="img-box"><span class="wipe" aria-hidden="true"></span><img src="'+src+'" alt="'+esc(alt)+'" loading="lazy" decoding="async" width="'+(w||300)+'" height="'+(h||400)+'" onload="this.classList.add(\'loaded\')"></div>';
}

$('#heroSlides').innerHTML=D.heroPlans.map(function(p,i){
  var media=p.type==='video'
    ?'<video id="heroVid" src="'+p.src+'" poster="'+(p.poster||'')+'" muted autoplay playsinline loop preload="auto" aria-label="'+esc(p.alt)+'"></video>'
    :'<img src="'+(p.src||'')+'" alt="'+esc(p.alt)+'" decoding="async">';
  return '<div class="hero-slide'+(i===0?' on':'')+'" data-i="'+i+'">'+media+'</div>';
}).join('');
$('#heroDots').innerHTML=D.heroPlans.map(function(_,i){return '<i class="'+(i===0?'on':'')+'"></i>'}).join('');

var sIdx=0,slides=$$('.hero-slide'),dots=$$('#heroDots i');
if(!red&&slides.length>1){
  setInterval(function(){
    if(document.hidden||$('#homeView').hidden)return;
    slides[sIdx].classList.remove('on');dots[sIdx].classList.remove('on');
    sIdx=(sIdx+1)%slides.length;
    slides[sIdx].classList.add('on');dots[sIdx].classList.add('on');
  },2500);
}

var vid=$('#heroVid'),btnSnd=$('#btnSound');
if(btnSnd){
  btnSnd.addEventListener('click',function(){
    if(!vid)return;
    vid.muted=!vid.muted;
    if(!vid.muted){vid.play().catch(function(){})}
    btnSnd.textContent=vid.muted?'🔇 SON':'🔊 SON';
    btnSnd.setAttribute('aria-label',vid.muted?'Activer le son':'Couper le son');
  });
}

$('#colGrid').innerHTML=D.collections.map(function(c,i){
  var r=i%2===1;
  return '<a class="col-card'+(r?' r':'')+'" href="#collection-'+c.id+'">'+lazyImg(c.img,c.alt,300,r?320:430)+'<h3>'+esc(c.name)+'</h3></a>';
}).join('');

$('#manLines').innerHTML=D.manifesto.map(function(l){
  return '<div class="man-line-w"><p class="man-line">'+esc(l)+'</p></div>';
}).join('');

$('#tourCollage').innerHTML=D.tour3d.photos.map(function(p,i){
  return '<div class="cl-ph cl-'+i+'" data-speed="'+p.speed+'">'+(p.src?'<img src="'+p.src+'" alt="'+esc(p.alt)+'" loading="lazy">':'')+'</div>';
}).join('');
$('#tourCap').textContent=D.tour3d.caption;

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
  return '<div class="com-slide'+(i===0?' act':'')+'">'+(c.img?'<img src="'+c.img+'" alt="'+esc(c.caption)+'" loading="lazy">':'')+'</div>';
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
  e.preventDefault();$('#newsMsg').textContent='Merci ! Bienvenue dans la famille '+B.upper+'.';this.reset();
});

/* ---------- Panier complet (aichi-cart) ---------- */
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
  var c=getCart(),s=0,n=0,disc=Math.min(90,Math.max(0,+getSettings().discount||0));
  c.forEach(function(l){s+=cartLineInfo(l).price*(+l.q||1);n+=+l.q||1});
  return {n:n,sub:s,discp:disc,disc:s*disc/100,tot:s*(100-disc)/100};
}
function renderCart(){
  var c=getCart(),T=cartTotals(),cnt=$('#cartCnt');
  cnt.textContent=T.n;cnt.hidden=!T.n;
  var body=$('#cartBody'),foot=$('#cartFoot');
  if(!c.length){
    body.innerHTML='<p style="color:var(--taupe);text-align:center;padding:30px 0">Ton panier est vide.</p><a class="ly-btn" href="#boutique">Découvrir la boutique</a>';
    foot.innerHTML='';
    return;
  }
  body.innerHTML=c.map(function(l,i){
    var info=cartLineInfo(l);
    return '<div class="c-row">'+(info.img?'<img src="'+info.img+'" alt="">':'<div style="width:64px;aspect-ratio:3/4;background:var(--ph)"></div>')+'<div><b>'+esc(info.n)+'</b><small>'+esc(info.s)+'</small><div class="qty"><button type="button" data-cq="'+i+'" data-d="-1" aria-label="Moins">−</button><span>'+l.q+'</span><button type="button" data-cq="'+i+'" data-d="1" aria-label="Plus">+</button></div><button class="c-rm" type="button" data-crm="'+i+'">Retirer</button></div><b>'+fmt(info.price*l.q)+'</b></div>';
  }).join('');
  foot.innerHTML='<div class="c-sum"><div><span>Sous-total</span><span>'+fmt(T.sub)+'</span></div>'+(T.disc?'<div><span>Remise '+T.discp+'%</span><span>− '+fmt(T.disc)+'</span></div>':'')+'<div class="tot"><span>Total</span><span>'+fmt(T.tot)+'</span></div><a class="ly-btn" href="#commande">Passer la commande</a></div>';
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

function openCart(){renderCart();$('#ov').hidden=false;$('#cartDrawer').hidden=false}
function closeCart(){$('#ov').hidden=true;$('#cartDrawer').hidden=true}
$('#btnCart').addEventListener('click',openCart);
$('#closeCart').addEventListener('click',closeCart);
$('#ov').addEventListener('click',closeCart);

/* ---------- Vues pleine page (#pageView) ---------- */
var SHOP_ST={cat:'all',style:'',q:'',sort:'d'};
function setNavActive(name){
  $$('#pcNav a[data-nav]').forEach(function(a){a.classList.toggle('on',a.getAttribute('data-nav')===name)});
}
function showPage(html,title,navName){
  closeCart();setMenu(false);
  $('#homeView').hidden=true;
  var pv=$('#pageView');
  pv.innerHTML=html;
  pv.hidden=false;
  document.body.classList.add('subpage-on');
  setNavActive(navName||'boutique');
  document.title=title+' · '+B.upper;
  window.scrollTo(0,0);
}
function showHome(anchor){
  closeCart();setMenu(false);
  $('#pageView').hidden=true;
  $('#pageView').innerHTML='';
  $('#homeView').hidden=false;
  document.body.classList.remove('subpage-on');
  setNavActive(anchor==='sec-collections'?'collections':'accueil');
  document.title=B.upper+' — Streetwear '+B.city;
  if(window.ScrollTrigger)setTimeout(function(){window.ScrollTrigger.refresh()},60);
  if(anchor){
    var el=document.getElementById(anchor);
    if(el)setTimeout(function(){el.scrollIntoView({behavior:red?'auto':'smooth'})},80);
  }else{
    window.scrollTo(0,0);
  }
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
      return '<div class="sh-card"><a href="#pack-'+k.id+'"><div class="img-box">'+(im?'<img src="'+im+'" alt="'+esc(k.n)+'" loading="lazy">':'')+'<span class="sh-badge">−'+Math.round((+k.off||0)*100)+'%</span></div><h3>'+esc(k.n)+'</h3><p>'+fmt(packPrice(k))+'</p></a></div>';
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
    return '<div class="sh-card"><a href="#produit-'+p.id+'"><div class="img-box">'+(im?'<img src="'+im+'" alt="'+esc(p.n)+'" loading="lazy">':'')+(p.stock===0?'<span class="sh-badge">Épuisé</span>':p.b?'<span class="sh-badge">'+esc(p.b)+'</span>':'')+'</div><h3>'+esc(p.n)+'</h3><p>'+fmt(p.p)+'</p></a>'+(p.stock===0?'':'<button class="sh-plus" type="button" data-qadd="'+p.id+'" aria-label="Ajouter '+esc(p.n)+'">+</button>')+'</div>';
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
    +'<div class="sh-bar"><input class="sh-search" id="shSearch" type="search" placeholder="Rechercher une pièce…" value="'+esc(SHOP_ST.q)+'"><select class="sh-sort" id="shSort" aria-label="Trier"><option value="d">Nouveautés</option><option value="a">Prix croissant</option><option value="z">Prix décroissant</option></select></div>'
    +'<div class="sh-chips"><button class="sh-chip'+(SHOP_ST.cat==='all'&&!SHOP_ST.style?' on':'')+'" data-scat="all">Tout</button>'
    +cats.map(function(k){return '<button class="sh-chip'+(SHOP_ST.cat===k?' on':'')+'" data-scat="'+k+'">'+esc(CAT.CATS[k])+'</button>'}).join('')
    +'<button class="sh-chip'+(SHOP_ST.cat==='packs'?' on':'')+'" data-scat="packs">Packs</button>'
    +stys.map(function(k){return '<button class="sh-chip'+(SHOP_ST.style===k?' on':'')+'" data-ssty="'+k+'">'+esc(CAT.STY[k][0])+'</button>'}).join('')
    +'</div><div class="sh-grid" id="shGrid"></div>';
  showPage(html,title,'boutique');
  $('#shSort').value=SHOP_ST.sort;
  renderShopGrid();
}

/* Page Fiche Produit complète + Produits similaires */
var CUR_PROD={id:0,s:'',q:1};
function pageProduct(id){
  var p=prodById(id);if(!p){location.hash='#boutique';return}
  var ss=sizesOf(p),T=cartTotals();
  CUR_PROD={id:p.id,s:ss.length===1?ss[0]:'',q:1};
  var imgs=(p.imgs&&p.imgs.length)?p.imgs.map(resolveImg).filter(Boolean):[];
  var priceNow=T.discp>0?p.p*(100-T.discp)/100:p.p;
  var sim=getProducts().filter(function(x){return x.id!==p.id&&x.c===p.c}).slice(0,4);
  if(sim.length<4)sim=sim.concat(getProducts().filter(function(x){return x.id!==p.id&&x.c!==p.c}).slice(0,4-sim.length));
  var html='<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><a href="#boutique">Boutique</a><span>›</span><a href="#'+esc(p.c)+'">'+esc(CAT.CATS[p.c]||p.c)+'</a><span>›</span><span>'+esc(p.n)+'</span></div>'
    +'<div class="pd-wrap"><div class="pd-gal"><div class="pd-main" id="pdMain">'+(imgs[0]?'<img src="'+imgs[0]+'" alt="'+esc(p.n)+'">':'')+'</div>'
    +(imgs.length>1?'<div class="pd-thumbs">'+imgs.map(function(u,i){return '<button type="button" class="'+(i?'':'on')+'" data-pthumb="'+i+'"><img src="'+u+'" alt=""></button>'}).join('')+'</div>':'')
    +'</div><div class="pd-info"><h1>'+esc(p.n)+'</h1>'
    +'<p class="pd-price">'+(T.discp>0?'<s>'+fmt(p.p)+'</s>':'')+fmt(priceNow)+'</p>'
    +(T.discp>0?'<p style="margin:0 0 12px;font-size:12.5px;color:var(--bordeaux)">−'+T.discp+'% appliqué automatiquement au panier</p>':'')
    +'<p class="pd-desc">'+esc(p.d||'')+'</p>'
    +'<span class="pd-lbl">'+(p.c==='chaussures'?'Pointure':'Taille')+' <span id="pdSzL">'+(CUR_PROD.s?'· '+CUR_PROD.s:'')+'</span></span>'
    +'<div class="sz-row">'+ss.map(function(s){return '<button type="button" class="sz-btn'+(CUR_PROD.s===s?' on':'')+'" data-psz="'+esc(s)+'">'+esc(s)+'</button>'}).join('')+'</div>'
    +'<p class="pd-err" id="pdErr"></p>'
    +'<span class="pd-lbl">Quantité</span><div class="qty"><button type="button" data-pq="-1">−</button><span id="pdQ">1</span><button type="button" data-pq="1">+</button></div>'
    +'<div class="pd-acts">'+(p.stock===0?'<button class="ly-btn" type="button" disabled style="opacity:.5">Épuisé</button>':'<button class="ly-btn" type="button" id="pdAdd">Ajouter au panier</button><button class="ly-btn o" type="button" id="pdBuy">Acheter maintenant</button>')+'</div>'
    +'</div></div>'
    +(sim.length?'<div style="margin-top:54px"><div class="pg-head"><h2 style="font:500 28px/1.1 var(--serif);color:var(--bordeaux);margin:0">Vous aimerez aussi</h2></div><div class="sh-grid">'+sim.map(function(x){var im=resolveImg((x.imgs||[])[0]);return '<div class="sh-card"><a href="#produit-'+x.id+'"><div class="img-box">'+(im?'<img src="'+im+'" alt="'+esc(x.n)+'" loading="lazy">':'')+'</div><h3>'+esc(x.n)+'</h3><p>'+fmt(x.p)+'</p></a></div>'}).join('')+'</div></div>':'');
  showPage(html,p.n,'boutique');
}

/* Page Pack complète */
function pagePack(id){
  var k=packById(id);if(!k){location.hash='#packs';return}
  var im=k.img?resolveImg(k.img):resolveImg(((prodById((k.items||[])[0])||{}).imgs||[])[0]);
  var items=(k.items||[]).map(prodById).filter(Boolean);
  var html='<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><a href="#packs">Packs</a><span>›</span><span>'+esc(k.n)+'</span></div>'
    +'<div class="pd-wrap"><div class="pd-gal"><div class="pd-main">'+(im?'<img src="'+im+'" alt="'+esc(k.n)+'">':'')+'</div></div>'
    +'<div class="pd-info"><h1>'+esc(k.n)+'</h1><p class="pd-price">'+fmt(packPrice(k))+'</p>'
    +'<p style="margin:0 0 12px;font-size:12.5px;color:var(--bordeaux)">Économie de '+Math.round((+k.off||0)*100)+'%</p>'
    +'<p class="pd-desc">'+esc(k.d||'')+'</p>'
    +'<span class="pd-lbl">Taille de chaque pièce</span>'
    +items.map(function(p){var ss=sizesOf(p);return '<div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid rgba(90,26,31,.15)"><span>'+esc(p.n)+'</span><select class="sh-sort pk-sz" style="height:36px">'+(ss.length===1?'<option value="'+ss[0]+'">'+ss[0]+'</option>':'<option value="">Choisir</option>'+ss.map(function(s){return '<option>'+s+'</option>'}).join(''))+'</select></div>'}).join('')
    +'<p class="pd-err" id="pdErr"></p>'
    +'<div class="pd-acts"><button class="ly-btn" type="button" data-pkadd="'+k.id+'">Ajouter le pack au panier</button></div></div></div>';
  showPage(html,k.n,'boutique');
}

/* Page Commande complète */
function pageCheckout(){
  var c=getCart();
  if(!c.length){
    showPage('<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><span>Commande</span></div><div class="co-ok"><h1>Ton panier est vide</h1><p style="color:var(--taupe);margin:10px 0 22px">Découvre nos collections et ajoute des pièces avant de commander.</p><a class="ly-btn" href="#boutique" style="max-width:260px;margin:0 auto">Voir la boutique</a></div>','Commande','boutique');
    return;
  }
  var s=getSettings(),T=cartTotals();
  var linesHtml=c.map(function(l){var info=cartLineInfo(l);return '<div class="c-row">'+(info.img?'<img src="'+info.img+'" alt="">':'<div></div>')+'<div><b>'+esc(info.n)+'</b><small>'+esc(info.s)+' · x'+l.q+'</small></div><b>'+fmt(info.price*l.q)+'</b></div>'}).join('');
  var html='<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><a href="#boutique">Boutique</a><span>›</span><span>Commande</span></div>'
    +'<div class="pg-head"><h1>Finaliser la commande</h1><p>Livraison rapide à Dakar et dans tout le Sénégal.</p></div>'
    +'<div class="co-grid"><form class="co-form" id="coForm">'
    +'<label>Nom complet *<input id="coName" required maxlength="80" autocomplete="name"></label>'
    +'<label>Téléphone *<input id="coPhone" type="tel" required minlength="6" maxlength="25" autocomplete="tel"></label>'
    +'<label>Adresse de livraison *<input id="coAddr" required maxlength="160" autocomplete="street-address"></label>'
    +'<label>Ville<input id="coCity" required maxlength="60" value="Dakar"></label>'
    +'<label>Zone de livraison<select id="coZone">'+(s.zones||[]).map(function(z){return '<option value="'+esc(z.id)+'" data-fee="'+(+z.fee||0)+'">'+esc(z.name)+' (+'+fmt(z.fee||0)+')</option>'}).join('')+'</select></label>'
    +'<label>Moyen de paiement<select id="coPay">'+(s.pays||[]).map(function(m){return '<option value="'+esc(m)+'">'+esc(m)+'</option>'}).join('')+'</select></label>'
    +'<button class="ly-btn" type="submit" style="margin-top:8px">Confirmer la commande</button></form>'
    +'<div class="co-box">'+linesHtml+'<div class="c-sum" style="margin-top:10px"><div><span>Sous-total</span><span>'+fmt(T.sub)+'</span></div>'
    +(T.disc?'<div><span>Remise '+T.discp+'%</span><span>− '+fmt(T.disc)+'</span></div>':'')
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
  if(nm.length<2||ph.replace(/\D/g,'').length<6||ad.length<3){toast('Vérifie tes coordonnées');return}
  _lastOrder=Date.now();
  var T=cartTotals(),sel=$('#coZone'),opt=sel&&sel.options[sel.selectedIndex];
  var zoneId=sel?sel.value:'',fee=opt?+opt.getAttribute('data-fee')||0:0;
  var no='LY-'+Math.floor(100000+Math.random()*899999);
  var order={
    no:no,name:nm,phone:ph,address:ad,city:ct,
    pay:$('#coPay').value,
    lines:c.map(function(l){var info=cartLineInfo(l);return {id:l.id||null,pack:l.pack||null,n:info.n,s:info.s,q:Math.max(1,Math.min(50,+l.q||1)),pr:info.price}}),
    sub:T.sub,disc:T.disc,discp:T.discp,total:T.tot,status:'nouvelle',paid:false,at:Date.now(),
    ship:{st:'attente',zone:zoneId,fee:fee,driver:'',eta:'',track:'',hist:[{st:'attente',at:Date.now()}]}
  };
  try{
    var db=getDB();if(!Array.isArray(db.orders))db.orders=[];
    db.orders.push(order);localStorage.setItem(DB_KEY,JSON.stringify(db));
  }catch(err){}
  saveCart([]);renderCart();
  $('#pageView').innerHTML='<div class="co-ok"><h1 style="font-family:var(--serif);font-size:34px;color:var(--bordeaux);margin:0 0 8px">Merci <span class="serif-it">'+esc(nm)+'</span></h1><p>Commande <b>'+esc(no)+'</b> enregistrée · <b>'+fmt(T.tot+fee)+'</b></p><p style="color:var(--taupe);font-size:13.5px;margin:12px 0 22px">La boutique '+esc(B.display)+' te contactera très vite pour confirmer la livraison.</p><a class="ly-btn" href="#boutique" style="max-width:260px;margin:0 auto">Continuer mes achats</a></div>';
  window.scrollTo(0,0);
}

/* Pages À propos & Contact complètes */
function pageInfo(tab){
  var s=getSettings();
  if(tab==='about'){
    showPage('<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><span>À propos</span></div>'
      +'<div class="pg-head"><h1>À propos de <span class="serif-it">'+esc(B.display)+'</span></h1><p>Streetwear africain premium entre Dakar et le monde.</p></div>'
      +'<div class="co-box" style="max-width:780px"><h2 style="font-family:var(--serif);font-size:28px;color:var(--bordeaux);margin:0 0 12px">Une démarche. Une allure. Un mouvement.</h2><p>'+esc(B.display)+' conçoit des pièces fortes en séries courtes : ensembles structurés, t-shirts graphiques, vestes tailleur, chaussures et accessoires pensés pour composer une tenue complète.</p><p style="color:var(--taupe)">Collections actuelles : Trajectoire, World Cup 26, Cineraria et Mbëkk Mi.</p><div style="margin-top:20px;display:flex;gap:12px;flex-wrap:wrap"><a class="ly-btn" style="width:auto" href="#boutique">Découvrir la boutique</a><a class="ly-btn o" style="width:auto" href="#contact">Nous contacter</a></div></div>','À propos','apropos');
  }else{
    showPage('<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><span>Contact</span></div>'
      +'<div class="pg-head"><h1>Contact</h1><p>Une question sur une taille, une livraison ou une pièce ? Écris-nous.</p></div>'
      +'<div class="co-grid"><form class="co-form" id="infoForm"><label>Nom<input required></label><label>E-mail<input type="email" required></label><label>Message<textarea rows="4" required></textarea></label><button class="ly-btn" type="submit">Envoyer</button><p id="infoMsg" style="color:var(--bordeaux);font-weight:600"></p></form>'
      +'<div class="co-box"><p><b>Adresse :</b> '+esc(s.address)+'</p><p><b>E-mail :</b> '+esc(s.email)+'</p><p><b>Téléphone :</b> '+esc(s.phone)+'</p></div></div>','Contact','contact');
    $('#infoForm').addEventListener('submit',function(ev){ev.preventDefault();$('#infoMsg').textContent='Message prêt ! Contacte-nous aussi directement par téléphone ou WhatsApp.';this.reset()});
  }
}

/* ---------- Menu burger & Visite 3D ---------- */
var md=$('#menuDrawer'),bm=$('#btnMenu');
function setMenu(open){md.hidden=!open;md.classList.toggle('on',open);bm.setAttribute('aria-expanded',String(open))}
bm.addEventListener('click',function(){setMenu(true)});
$('#closeMenu').addEventListener('click',function(){setMenu(false)});
$$('#menuDrawer a').forEach(function(a){a.addEventListener('click',function(){setMenu(false)})});

function openTour(){if(!/^https:\/\/my\.matterport\.com\//.test(D.tour3d.embedUrl||''))return;$('#tourFrame').src=D.tour3d.embedUrl;$('#tourModal').hidden=false;document.body.style.overflow='hidden'}
$('#btnTour3d').addEventListener('click',openTour);
$('#menuTour').addEventListener('click',function(e){e.preventDefault();setMenu(false);openTour()});
var pcTour=$('#pcTourLink');if(pcTour)pcTour.addEventListener('click',function(e){e.preventDefault();openTour()});
var ftrTour=$('#ftrTourLink');if(ftrTour)ftrTour.addEventListener('click',function(e){e.preventDefault();openTour()});
$('#closeTour').addEventListener('click',function(){$('#tourModal').hidden=true;$('#tourFrame').src='';document.body.style.overflow=''});

/* Page Collections Privée : uniquement les pièces les plus chères et les plus rares, style photos collées au mur */
function pageCollections(){
  var rares=getProducts().filter(function(p){
    return p.b==='Pièce unique'||p.b==='Best-seller'||p.p>=58000;
  }).sort(function(a,b){return b.p-a.p}).slice(0,9);
  if(!rares.length)rares=getProducts().slice().sort(function(a,b){return b.p-a.p}).slice(0,6);

  var cards=rares.map(function(p,i){
    var im=resolveImg((p.imgs||[])[0]);
    var num=(i+1)<10?'0'+(i+1):String(i+1);
    var tag=p.b?p.b:'Édition rare';
    return '<a class="wall-pin" href="#produit-'+p.id+'">'
      +'<span class="wall-tape" aria-hidden="true"></span>'
      +'<div class="wall-img">'+(im?'<img src="'+im+'" alt="'+esc(p.n)+'" loading="lazy" decoding="async">':'')+'</div>'
      +'<div class="wall-cap">'
      +'<div class="wall-meta"><span>Archive N° '+num+'</span><span>'+esc(tag)+'</span></div>'
      +'<h2>'+esc(p.n)+'</h2>'
      +'<span class="wall-pr">'+fmt(p.p)+'</span>'
      +'</div></a>';
  }).join('');

  var html='<div class="crumb"><a href="#accueil">Accueil</a><span>›</span><span>Collections Privées</span></div>'
    +'<div class="wall-hero"><small>Salon Privé · Séries Limitées</small><h1>Les Pièces d\'Exception <span class="serif-it">'+esc(B.display)+'</span></h1><p>Une sélection exclusive réservée aux amateurs de coupes rares, matières nobles et éditions numérotées.</p></div>'
    +'<div class="wall-board"><div class="wall-grid">'+cards+'</div></div>'
    +'<div style="text-align:center;margin-top:34px"><a class="ly-btn o" style="width:auto;padding:0 28px" href="#boutique">Voir toute la boutique</a></div>';
  showPage(html,'Collections Privées','collections');
}

/* ---------- Routeur principal par hash ---------- */
var COL_STYLES={trajectoire:'classique','world-cup-26':'casual',cineraria:'ceremonie','mbekk-mi':'soiree'};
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
  if(e.key==='Escape'){setMenu(false);closeCart();$('#tourModal').hidden=true;$('#tourFrame').src='';document.body.style.overflow=''}
});

window.addEventListener('storage',function(e){
  if(e.key===DB_KEY){
    applyDynamicSettings();renderHomeProducts();renderCart();
    if(!$('#pageView').hidden&&$('#shGrid'))renderShopGrid();
  }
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
  var heroTl=gsap.timeline({
    scrollTrigger:{trigger:'#sec-hero',start:'top top',end:'bottom bottom',scrub:1}
  });
  heroTl
    .to(['#heroBot','#heroDots'],{opacity:0,y:10,duration:0.16,ease:'power2.out'},0)
    .to('#heroBlinds i',{scaleX:1,opacity:1,stagger:0.025,duration:0.22,ease:'power2.inOut'},0.06)
    .fromTo('#heroFrame',
      {clipPath:'inset(0% 0px 0% 0px)'},
      {clipPath:'inset(calc(100% - '+maskH+'px) '+padX+'px 0px '+padX+'px)',duration:0.46,ease:'power2.inOut'},
      0.16
    )
    .fromTo('#heroMask',
      {opacity:0,scaleY:1.38},
      {opacity:1,scaleY:1,duration:0.3,ease:'power2.out'},
      0.34
    )
    .to('#heroBlinds i',{scaleX:0,opacity:0,stagger:0.02,duration:0.2,ease:'power2.out'},0.44);

  ST.create({
    trigger:'#sec-hero',start:'48% top',
    onEnter:function(){$('#hdr').classList.add('on')},
    onLeaveBack:function(){$('#hdr').classList.remove('on')}
  });

  gsap.fromTo('.col-head',
    {y:26,opacity:0.4},
    {y:0,opacity:1,ease:'none',scrollTrigger:{trigger:'#sec-collections',start:'top 92%',end:'top 55%',scrub:0.8}}
  );

  $$('#colGrid .col-card, #newGridTop .prod-card, #newGridBot .prod-card, #cinGrid .cin-card').forEach(function(card,i){
    var wipe=card.querySelector('.wipe'),im=card.querySelector('img');
    if(wipe)gsap.to(wipe,{scaleX:0,duration:0.95,delay:(i%2)*0.08,ease:'expo.inOut',scrollTrigger:{trigger:card,start:'top 86%',once:true}});
    if(im)gsap.fromTo(im,{scale:1.14},{scale:1,duration:0.95,delay:(i%2)*0.08,ease:'power3.out',scrollTrigger:{trigger:card,start:'top 86%',once:true}});
    if(card.classList.contains('r')&&!isPC)gsap.to(card,{y:-18,ease:'none',scrollTrigger:{trigger:card,start:'top bottom',end:'bottom top',scrub:0.8}});
  });

  gsap.from('.man-line',{yPercent:110,duration:0.85,stagger:0.14,ease:'expo.out',scrollTrigger:{trigger:'#sec-manifesto',start:'top 80%',once:true}});
  gsap.to('#manLines',{y:-20,ease:'none',scrollTrigger:{trigger:'#sec-manifesto',start:'top bottom',end:'bottom top',scrub:0.8}});

  $$('.cl-ph').forEach(function(el,i){
    if(!isPC)gsap.to(el,{y:'+=10',duration:3.2+i*0.4,repeat:-1,yoyo:true,ease:'sine.inOut'});
    var sp=parseFloat(el.dataset.speed||'1');
    gsap.to(el,{yPercent:(1-sp)*(isPC?22:32),ease:'none',scrollTrigger:{trigger:'#sec-tour3d',start:'top bottom',end:'bottom top',scrub:0.8}});
  });
  $$('.draw-oval, .draw-arr').forEach(function(el){
    gsap.to(el,{strokeDashoffset:0,duration:1.15,ease:'power3.out',scrollTrigger:{trigger:el,start:'top 88%',once:true}});
  });

  if(!isPC){
    gsap.from('.cin-stair',{yPercent:110,duration:0.85,stagger:0.12,ease:'expo.out',scrollTrigger:{trigger:'#cinStairs',start:'top 85%',once:true}});
  }
}

window.addEventListener('DOMContentLoaded',function(){initAnimations();renderRoute()});
window.addEventListener('load',function(){if(window.ScrollTrigger)window.ScrollTrigger.refresh()});
})();
