import { MEDIA } from '../data/media.js';
import { qs } from '../core/escape.js';

/**
 * Initialise le lecteur vidéo adaptatif A/B du héro (HLS 4K/60 i/s + repli MP4, fondu 800 ms, lecture auto muette).
 */
export function initHeroVideo() {
  const cfg = MEDIA.hero;
  const stage = qs('#heroSlides');
  if (!cfg || !Array.isArray(cfg.videos) || !cfg.videos.length || !stage) return;

  const red = Boolean(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const eff = conn && conn.effectiveType ? conn.effectiveType : '4g';
  const saveData = Boolean(conn && conn.saveData);
  const lowNet = saveData || eff === 'slow-2g' || eff === '2g' || eff === '3g';
  const crossMs = cfg.crossfadeMs || 800;

  stage.innerHTML =
    `<img class="hero-poster" id="heroPoster" src="${cfg.videos[0].poster}" alt="${cfg.videos[0].title || 'LEYTI'}" fetchpriority="high" decoding="async">` +
    '<video id="heroVidA" class="hero-vid on" autoplay muted playsinline preload="auto" aria-hidden="true" tabindex="-1"></video>' +
    '<video id="heroVidB" class="hero-vid" muted playsinline preload="auto" aria-hidden="true" tabindex="-1"></video>';

  const dotsBox = qs('#heroDots');
  if (dotsBox) {
    dotsBox.innerHTML = cfg.videos
      .map(
        (_, i) =>
          `<button type="button" class="${i === 0 ? 'on' : ''}" data-hv="${i}" aria-label="Vidéo ${i + 1} sur ${cfg.videos.length}" aria-current="${i === 0 ? 'true' : 'false'}"></button>`
      )
      .join('');
  }

  const posterEl = qs('#heroPoster');
  const slots = [
    { el: qs('#heroVidA'), hls: null, idx: -1, preloaded: false, lastDrops: 0, dropChecks: 0 },
    { el: qs('#heroVidB'), hls: null, idx: -1, preloaded: false, lastDrops: 0, dropChecks: 0 }
  ];
  let activeSlot = 0;
  let curIdx = 0;
  let userPaused = false;
  let inView = true;
  let switching = false;
  let soundOn = false;

  try {
    soundOn = sessionStorage.getItem('leyti-hero-sound') === '1';
  } catch {
    // Ignore
  }

  let hlsPromise = null;
  function ensureHls() {
    if (window.Hls) return Promise.resolve(window.Hls);
    if (hlsPromise) return hlsPromise;
    hlsPromise = new Promise((res) => {
      const s = document.createElement('script');
      s.src = 'js/vendor/hls.min.js';
      s.onload = () => res(window.Hls || null);
      s.onerror = () => res(null);
      document.head.appendChild(s);
    });
    return hlsPromise;
  }

  function targetHeightCap() {
    if (lowNet || red) return 720;
    if (window.innerWidth <= 1024) return 1080;
    const pxW =
      (window.screen && window.screen.width ? window.screen.width : window.innerWidth) *
      (window.devicePixelRatio || 1);
    if (pxW <= 1920) return 1080;
    if (pxW <= 2560) return 1440;
    if (conn && typeof conn.downlink === 'number' && conn.downlink < 15) return 1440;
    return 2160;
  }

  function pickStartLevel(levels) {
    const capH = targetHeightCap();
    let best = 0;
    for (let i = 0; i < levels.length; i++) {
      if ((levels[i].height || 0) <= capH && levels[i].height >= (levels[best].height || 0)) {
        best = i;
      }
    }
    return best;
  }

  function applyCeiling(hls, maxH) {
    if (!hls || !hls.levels || !hls.levels.length) return;
    let cap = -1;
    for (let i = 0; i < hls.levels.length; i++) {
      if ((hls.levels[i].height || 0) <= maxH) cap = i;
    }
    if (cap > -1) hls.autoLevelCapping = cap;
  }

  const btnSnd = qs('#btnSound');
  const btnPlay = qs('#btnPlayPause');

  function syncSoundBtn() {
    if (!btnSnd) return;
    btnSnd.setAttribute('aria-pressed', String(soundOn));
    btnSnd.setAttribute('aria-label', soundOn ? 'Couper le son' : 'Activer le son');
    const off = btnSnd.querySelector('.snd-off');
    const on = btnSnd.querySelector('.snd-on');
    if (off) off.hidden = soundOn;
    if (on) on.hidden = !soundOn;
  }

  function syncPlayBtn() {
    if (!btnPlay) return;
    btnPlay.setAttribute('aria-pressed', String(userPaused));
    btnPlay.setAttribute('aria-label', userPaused ? 'Lire la vidéo' : 'Mettre la vidéo en pause');
    const pI = btnPlay.querySelector('.pp-pause');
    const rI = btnPlay.querySelector('.pp-play');
    const lbl = btnPlay.querySelector('span');
    if (pI) pI.hidden = userPaused;
    if (rI) rI.hidden = !userPaused;
    if (lbl) lbl.textContent = userPaused ? 'LIRE' : 'PAUSE';
  }

  function syncDots() {
    if (!dotsBox) return;
    const btns = dotsBox.querySelectorAll('button');
    for (let i = 0; i < btns.length; i++) {
      const on = i === curIdx;
      btns[i].classList.toggle('on', on);
      btns[i].setAttribute('aria-current', on ? 'true' : 'false');
    }
  }

  function safePlay(v) {
    if (userPaused || !inView || document.hidden) return;
    if (!soundOn) v.muted = true;
    let p;
    try {
      p = v.play();
    } catch {
      return;
    }
    if (p && typeof p.catch === 'function') {
      p.catch((err) => {
        if (v.readyState < 2 || (err && err.name === 'AbortError')) {
          v.addEventListener(
            'canplay',
            () => {
              if (!userPaused && inView) safePlay(v);
            },
            { once: true }
          );
          return;
        }
        userPaused = true;
        syncPlayBtn();
      });
    }
  }

  function attachSource(slot, vidIdx) {
    const v = slot.el;
    const info = cfg.videos[vidIdx];
    if (!info) return Promise.resolve();
    if (slot.idx === vidIdx && slot.preloaded) return Promise.resolve();
    slot.idx = vidIdx;
    slot.preloaded = true;
    slot.lastDrops = 0;
    slot.dropChecks = 0;
    if (slot.hls) {
      try {
        slot.hls.destroy();
      } catch {
        // Ignore
      }
      slot.hls = null;
    }
    v.poster = info.poster || '';

    const nativeHls = v.canPlayType('application/vnd.apple.mpegurl');
    if (nativeHls === 'probably' || nativeHls === 'maybe') {
      v.src = info.hls;
      v.addEventListener(
        'error',
        () => {
          if (v.src.indexOf('.m3u8') > -1 && info.mp4) v.src = info.mp4;
        },
        { once: true }
      );
      return Promise.resolve();
    }

    return ensureHls().then((Hls) => {
      if (Hls && Hls.isSupported() && info.hls) {
        const hls = new Hls({
          capLevelToPlayerSize: true,
          maxBufferLength: 20,
          backBufferLength: 10,
          startLevel: -1
        });
        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          applyCeiling(hls, targetHeightCap());
          hls.startLevel = pickStartLevel(hls.levels);
          if (!userPaused && inView && slots[activeSlot] === slot) safePlay(v);
        });
        hls.on(Hls.Events.ERROR, (_, data) => {
          if (data && data.fatal) {
            try {
              hls.destroy();
            } catch {
              // Ignore
            }
            slot.hls = null;
            if (info.mp4) {
              v.src = info.mp4;
              v.load();
              if (!userPaused && inView && slots[activeSlot] === slot) safePlay(v);
            }
          }
        });
        hls.loadSource(info.hls);
        hls.attachMedia(v);
        slot.hls = hls;
      } else if (info.mp4) {
        v.src = info.mp4;
        v.load();
      }
    });
  }

  function crossfadeAudio(vOut, vIn) {
    if (!soundOn) {
      vOut.muted = true;
      vIn.muted = true;
      return;
    }
    vIn.volume = 0;
    vIn.muted = false;
    const t0 = performance.now();
    (function step(now) {
      const k = Math.min(1, (now - t0) / crossMs);
      try {
        vOut.volume = Math.max(0, 1 - k);
        vIn.volume = Math.min(1, k);
      } catch {
        // Ignore
      }
      if (k < 1) requestAnimationFrame(step);
      else {
        vOut.muted = true;
        vOut.volume = 1;
      }
    })(t0);
  }

  function switchTo(nextIdx) {
    if (switching || nextIdx === curIdx) return;
    switching = true;
    const outSlot = slots[activeSlot];
    const inSlot = slots[1 - activeSlot];
    curIdx = nextIdx;
    syncDots();
    attachSource(inSlot, nextIdx).then(() => {
      inSlot.el.currentTime = 0;
      inSlot.el.style.willChange = 'opacity';
      outSlot.el.style.willChange = 'opacity';
      safePlay(inSlot.el);
      crossfadeAudio(outSlot.el, inSlot.el);
      inSlot.el.classList.add('on');
      outSlot.el.classList.remove('on');
      activeSlot = 1 - activeSlot;
      setTimeout(() => {
        try {
          outSlot.el.pause();
        } catch {
          // Ignore
        }
        inSlot.el.style.willChange = 'auto';
        outSlot.el.style.willChange = 'auto';
        switching = false;
      }, crossMs + 40);
    });
  }

  slots.forEach((slot, si) => {
    slot.el.addEventListener('playing', () => {
      if (posterEl) posterEl.classList.add('hide');
    });
    slot.el.addEventListener('timeupdate', () => {
      if (si !== activeSlot || switching || userPaused) return;
      const d = slot.el.duration;
      if (!d || isNaN(d)) return;
      const ratio = slot.el.currentTime / d;
      const next = (curIdx + 1) % cfg.videos.length;
      if (ratio >= 0.7 && slots[1 - activeSlot].idx !== next) {
        attachSource(slots[1 - activeSlot], next);
      }
      if (d - slot.el.currentTime <= crossMs / 1000 + 0.15) {
        switchTo(next);
      }
    });
    slot.el.addEventListener('ended', () => {
      if (si === activeSlot) switchTo((curIdx + 1) % cfg.videos.length);
    });
  });

  setInterval(() => {
    const s = slots[activeSlot];
    if (!s || !s.hls || s.el.paused || !s.el.getVideoPlaybackQuality) return;
    const q = s.el.getVideoPlaybackQuality();
    const drops = q.droppedVideoFrames || 0;
    const delta = drops - s.lastDrops;
    s.lastDrops = drops;
    if (delta > 24) {
      s.dropChecks++;
      if (s.dropChecks >= 2 && s.hls.currentLevel > 0) {
        s.hls.autoLevelCapping = Math.max(0, s.hls.currentLevel - 1);
        s.dropChecks = 0;
      }
    } else {
      s.dropChecks = 0;
    }
  }, 2000);

  if (btnSnd) {
    syncSoundBtn();
    btnSnd.addEventListener('click', () => {
      const v = slots[activeSlot].el;
      soundOn = !soundOn;
      v.muted = !soundOn;
      if (soundOn) {
        v.volume = 1;
        if (v.paused && !userPaused) safePlay(v);
      }
      try {
        sessionStorage.setItem('leyti-hero-sound', soundOn ? '1' : '0');
      } catch {
        // Ignore
      }
      syncSoundBtn();
    });
  }

  if (btnPlay) {
    syncPlayBtn();
    btnPlay.addEventListener('click', () => {
      userPaused = !userPaused;
      const v = slots[activeSlot].el;
      if (userPaused) {
        try {
          v.pause();
        } catch {
          // Ignore
        }
      } else {
        safePlay(v);
      }
      syncPlayBtn();
    });
  }

  if (dotsBox) {
    dotsBox.addEventListener('click', (e) => {
      const b = e.target.closest('[data-hv]');
      if (!b) return;
      switchTo(+b.getAttribute('data-hv'));
    });
  }

  document.addEventListener('visibilitychange', () => {
    const v = slots[activeSlot].el;
    if (document.hidden) {
      try {
        v.pause();
      } catch {
        // Ignore
      }
    } else if (!userPaused && inView) {
      safePlay(v);
    }
  });

  const secHero = qs('#sec-hero');
  if (secHero && 'IntersectionObserver' in window) {
    new IntersectionObserver(
      (ents) => {
        ents.forEach((en) => {
          inView = en.isIntersecting;
          const v = slots[activeSlot].el;
          if (!inView) {
            try {
              v.pause();
            } catch {
              // Ignore
            }
            if (soundOn) v.muted = true;
          } else {
            if (!userPaused) safePlay(v);
            if (soundOn) v.muted = false;
          }
        });
      },
      { threshold: 0.05 }
    ).observe(secHero);
  }

  const firstVid = slots[0].el;
  firstVid.muted = true;
  firstVid.addEventListener(
    'canplay',
    () => {
      if (!userPaused && inView && firstVid.paused) safePlay(firstVid);
    },
    { once: true }
  );
  attachSource(slots[0], 0).then(() => {
    firstVid.muted = true;
    safePlay(firstVid);
    if (soundOn) {
      soundOn = false;
      syncSoundBtn();
    }
  });
}

