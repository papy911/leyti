/* LEYTI — Lecteur Héro A/B adaptatif HLS 4K/60 i/s, fondu 800 ms, contrôles accessibles & repli propre */
(function(){
'use strict';
var cfg=(window.LEYTI_MEDIA&&window.LEYTI_MEDIA.hero)||null;
var stage=document.getElementById('heroSlides');
if(!cfg||!Array.isArray(cfg.videos)||!cfg.videos.length||!stage)return;

var red=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var conn=navigator.connection||navigator.mozConnection||navigator.webkitConnection;
var eff=conn&&conn.effectiveType?conn.effectiveType:'4g';
var saveData=!!(conn&&conn.saveData);
var lowNet=saveData||eff==='slow-2g'||eff==='2g'||eff==='3g';
var crossMs=cfg.crossfadeMs||800;

/* ---------- Construction DOM A/B + Poster immédiat ---------- */
stage.innerHTML='<img class="hero-poster" id="heroPoster" src="'+cfg.videos[0].poster+'" alt="'+(cfg.videos[0].title||'LEYTI')+'" fetchpriority="high" decoding="async">'
  +'<video id="heroVidA" class="hero-vid on" autoplay muted playsinline preload="auto" aria-hidden="true" tabindex="-1"></video>'
  +'<video id="heroVidB" class="hero-vid" muted playsinline preload="auto" aria-hidden="true" tabindex="-1"></video>';

var dotsBox=document.getElementById('heroDots');
if(dotsBox){
  dotsBox.innerHTML=cfg.videos.map(function(v,i){
    return '<button type="button" class="'+(i===0?'on':'')+'" data-hv="'+i+'" aria-label="Vidéo '+(i+1)+' sur '+cfg.videos.length+'" aria-current="'+(i===0?'true':'false')+'"></button>';
  }).join('');
}

var posterEl=document.getElementById('heroPoster');
var slots=[
  {el:document.getElementById('heroVidA'),hls:null,idx:-1,preloaded:false,lastDrops:0,dropChecks:0},
  {el:document.getElementById('heroVidB'),hls:null,idx:-1,preloaded:false,lastDrops:0,dropChecks:0}
];
var activeSlot=0,curIdx=0,userPaused=false,inView=true,switching=false,soundOn=false;
try{soundOn=sessionStorage.getItem('leyti-hero-sound')==='1'}catch(e){}

/* ---------- Chargement paresseux de hls.js ---------- */
var hlsPromise=null;
function ensureHls(){
  if(window.Hls)return Promise.resolve(window.Hls);
  if(hlsPromise)return hlsPromise;
  hlsPromise=new Promise(function(res){
    var s=document.createElement('script');
    s.src='js/vendor/hls.min.js';
    s.onload=function(){res(window.Hls||null)};
    s.onerror=function(){res(null)};
    document.head.appendChild(s);
  });
  return hlsPromise;
}

function targetHeightCap(){
  if(lowNet||red)return 720;
  if(window.innerWidth<=1024)return 1080;
  var pxW=(window.screen&&window.screen.width?window.screen.width:window.innerWidth)*(window.devicePixelRatio||1);
  if(pxW<=1920)return 1080;
  if(pxW<=2560)return 1440;
  if(conn&&typeof conn.downlink==='number'&&conn.downlink<15)return 1440;
  return 2160;
}

function pickStartLevel(levels){
  var capH=targetHeightCap(),best=0;
  for(var i=0;i<levels.length;i++){
    if((levels[i].height||0)<=capH&&levels[i].height>=(levels[best].height||0))best=i;
  }
  return best;
}

function applyCeiling(hls,maxH){
  if(!hls||!hls.levels||!hls.levels.length)return;
  var cap=-1;
  for(var i=0;i<hls.levels.length;i++){
    if((hls.levels[i].height||0)<=maxH)cap=i;
  }
  if(cap>-1)hls.autoLevelCapping=cap;
}

function attachSource(slot,vidIdx){
  var v=slot.el,info=cfg.videos[vidIdx];
  if(!info)return Promise.resolve();
  if(slot.idx===vidIdx&&slot.preloaded)return Promise.resolve();
  slot.idx=vidIdx;slot.preloaded=true;slot.lastDrops=0;slot.dropChecks=0;
  if(slot.hls){try{slot.hls.destroy()}catch(e){}slot.hls=null}
  v.poster=info.poster||'';

  var nativeHls=v.canPlayType('application/vnd.apple.mpegurl');
  if(nativeHls==='probably'||nativeHls==='maybe'){
    v.src=info.hls;
    v.addEventListener('error',function(){if(v.src.indexOf('.m3u8')>-1&&info.mp4)v.src=info.mp4},{once:true});
    return Promise.resolve();
  }
  return ensureHls().then(function(Hls){
    if(Hls&&Hls.isSupported()&&info.hls){
      var hls=new Hls({
        capLevelToPlayerSize:true,
        maxBufferLength:20,
        backBufferLength:10,
        startLevel:-1
      });
      hls.on(Hls.Events.MANIFEST_PARSED,function(){
        applyCeiling(hls,targetHeightCap());
        hls.startLevel=pickStartLevel(hls.levels);
        if(!userPaused&&inView&&slots[activeSlot]===slot)safePlay(v);
      });
      hls.on(Hls.Events.ERROR,function(_,data){
        if(data&&data.fatal){
          try{hls.destroy()}catch(e){}
          slot.hls=null;
          if(info.mp4){v.src=info.mp4;v.load();if(!userPaused&&inView&&slots[activeSlot]===slot)safePlay(v)}
        }
      });
      hls.loadSource(info.hls);
      hls.attachMedia(v);
      slot.hls=hls;
    }else if(info.mp4){
      v.src=info.mp4;
      v.load();
    }
  });
}

function safePlay(v){
  if(userPaused||!inView||document.hidden)return;
  if(!soundOn)v.muted=true;
  var p;try{p=v.play()}catch(e){return}
  if(p&&typeof p.catch==='function'){
    p.catch(function(err){
      if(v.readyState<2||(err&&err.name==='AbortError')){
        v.addEventListener('canplay',function(){if(!userPaused&&inView)safePlay(v)},{once:true});
        return;
      }
      userPaused=true;syncPlayBtn();
    });
  }
}

/* ---------- Contrôles Son, Pause/Lecture & Points ---------- */
var btnSnd=document.getElementById('btnSound');
var btnPlay=document.getElementById('btnPlayPause');

function syncSoundBtn(){
  if(!btnSnd)return;
  btnSnd.setAttribute('aria-pressed',String(soundOn));
  btnSnd.setAttribute('aria-label',soundOn?'Couper le son':'Activer le son');
  var off=btnSnd.querySelector('.snd-off'),on=btnSnd.querySelector('.snd-on');
  if(off)off.hidden=soundOn;if(on)on.hidden=!soundOn;
}
function syncPlayBtn(){
  if(!btnPlay)return;
  btnPlay.setAttribute('aria-pressed',String(userPaused));
  btnPlay.setAttribute('aria-label',userPaused?'Lire la vidéo':'Mettre la vidéo en pause');
  var pI=btnPlay.querySelector('.pp-pause'),rI=btnPlay.querySelector('.pp-play'),lbl=btnPlay.querySelector('span');
  if(pI)pI.hidden=userPaused;if(rI)rI.hidden=!userPaused;
  if(lbl)lbl.textContent=userPaused?'LIRE':'PAUSE';
}
function syncDots(){
  if(!dotsBox)return;
  var btns=dotsBox.querySelectorAll('button');
  for(var i=0;i<btns.length;i++){
    var on=i===curIdx;
    btns[i].classList.toggle('on',on);
    btns[i].setAttribute('aria-current',on?'true':'false');
  }
}

/* ---------- Fondu enchaîné audio + vidéo (800 ms) ---------- */
function crossfadeAudio(vOut,vIn){
  if(!soundOn){vOut.muted=true;vIn.muted=true;return}
  vIn.volume=0;vIn.muted=false;
  var t0=performance.now();
  (function step(now){
    var k=Math.min(1,(now-t0)/crossMs);
    try{vOut.volume=Math.max(0,1-k);vIn.volume=Math.min(1,k)}catch(e){}
    if(k<1)requestAnimationFrame(step);
    else{vOut.muted=true;vOut.volume=1}
  })(t0);
}

function switchTo(nextIdx){
  if(switching||nextIdx===curIdx)return;
  switching=true;
  var outSlot=slots[activeSlot],inSlot=slots[1-activeSlot];
  curIdx=nextIdx;syncDots();
  attachSource(inSlot,nextIdx).then(function(){
    inSlot.el.currentTime=0;
    inSlot.el.style.willChange='opacity';
    outSlot.el.style.willChange='opacity';
    safePlay(inSlot.el);
    crossfadeAudio(outSlot.el,inSlot.el);
    inSlot.el.classList.add('on');
    outSlot.el.classList.remove('on');
    activeSlot=1-activeSlot;
    setTimeout(function(){
      try{outSlot.el.pause()}catch(e){}
      inSlot.el.style.willChange='auto';
      outSlot.el.style.willChange='auto';
      switching=false;
    },crossMs+40);
  });
}

/* ---------- Surveillance progression (précharge à 70% + enchaînement) & drops 4K ---------- */
slots.forEach(function(slot,si){
  slot.el.addEventListener('playing',function(){if(posterEl)posterEl.classList.add('hide')});
  slot.el.addEventListener('timeupdate',function(){
    if(si!==activeSlot||switching||userPaused)return;
    var d=slot.el.duration;if(!d||isNaN(d))return;
    var ratio=slot.el.currentTime/d;
    var next=(curIdx+1)%cfg.videos.length;
    if(ratio>=0.7&&slots[1-activeSlot].idx!==next){
      attachSource(slots[1-activeSlot],next);
    }
    if(d-slot.el.currentTime<=crossMs/1000+0.15){
      switchTo(next);
    }
  });
  slot.el.addEventListener('ended',function(){
    if(si===activeSlot)switchTo((curIdx+1)%cfg.videos.length);
  });
});

setInterval(function(){
  var s=slots[activeSlot];
  if(!s||!s.hls||s.el.paused||!s.el.getVideoPlaybackQuality)return;
  var q=s.el.getVideoPlaybackQuality(),drops=q.droppedVideoFrames||0;
  var delta=drops-s.lastDrops;s.lastDrops=drops;
  if(delta>24){
    s.dropChecks++;
    if(s.dropChecks>=2&&s.hls.currentLevel>0){
      s.hls.autoLevelCapping=Math.max(0,s.hls.currentLevel-1);
      s.dropChecks=0;
    }
  }else{s.dropChecks=0}
},2000);

/* ---------- Événements contrôles & visibilité ---------- */
if(btnSnd){
  syncSoundBtn();
  btnSnd.addEventListener('click',function(){
    var v=slots[activeSlot].el;
    soundOn=!soundOn;
    v.muted=!soundOn;
    if(soundOn){v.volume=1;if(v.paused&&!userPaused)safePlay(v)}
    try{sessionStorage.setItem('leyti-hero-sound',soundOn?'1':'0')}catch(e){}
    syncSoundBtn();
  });
}
if(btnPlay){
  syncPlayBtn();
  btnPlay.addEventListener('click',function(){
    userPaused=!userPaused;
    var v=slots[activeSlot].el;
    if(userPaused){try{v.pause()}catch(e){}}
    else{safePlay(v)}
    syncPlayBtn();
  });
}
if(dotsBox){
  dotsBox.addEventListener('click',function(e){
    var b=e.target.closest('[data-hv]');if(!b)return;
    switchTo(+b.getAttribute('data-hv'));
  });
}

document.addEventListener('visibilitychange',function(){
  var v=slots[activeSlot].el;
  if(document.hidden){try{v.pause()}catch(e){}}
  else if(!userPaused&&inView){safePlay(v)}
});

var secHero=document.getElementById('sec-hero');
if(secHero&&'IntersectionObserver' in window){
  new IntersectionObserver(function(ents){
    ents.forEach(function(en){
      inView=en.isIntersecting;
      var v=slots[activeSlot].el;
      if(!inView){
        try{v.pause()}catch(e){}
        if(soundOn){v.muted=true}
      }else{
        if(!userPaused)safePlay(v);
        if(soundOn)v.muted=false;
      }
    });
  },{threshold:0.05}).observe(secHero);
}

/* ---------- Démarrage initial (lecture auto garantie en muet) ---------- */
(function startHero(){
  var v=slots[0].el;
  v.muted=true;
  v.addEventListener('canplay',function(){if(!userPaused&&inView&&v.paused)safePlay(v)},{once:true});
  attachSource(slots[0],0).then(function(){
    v.muted=true;
    safePlay(v);
    if(soundOn){soundOn=false;syncSoundBtn()}
  });
})();
})();
