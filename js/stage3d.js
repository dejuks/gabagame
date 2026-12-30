// Shared set-up for the 3D games: a canvas that fits the stage, a quality setting that follows the device, and simple sounds.
const Stage3D = (label, shape) => {
  const T = THREE, { stage } = Play, c = document.createElement('canvas');
  c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); c.tabIndex = 0; stage.prepend(c);
  const css = document.createElement('style');
  css.textContent = `.stage{border-radius:22px;overflow:hidden;background:#10141c}.stage canvas{outline-offset:-4px}
.stage:fullscreen{width:100vw;height:100dvh;max-width:none;border-radius:0}.stage:fullscreen canvas{border-radius:0;height:100dvh;aspect-ratio:auto!important}
.over{position:absolute;color:#fff;font:700 15px/1.25 var(--body);pointer-events:none}.over button{pointer-events:auto}`;
  document.head.append(css);
  let gl;
  try { gl = new T.WebGLRenderer({ canvas: c, antialias: true, powerPreference: 'high-performance' }); } catch {
    stage.style.setProperty('--ratio', 1.4); c.style.aspectRatio = '1.4';
    Play.message('3D is turned off', 'This game needs 3D graphics (WebGL), which this browser does not offer. Try another browser, or pick a different game from the menu.', 'See all games', () => { location.href = 'index.html#games'; });
    return null;
  }
  gl.toneMapping = T.ACESFilmicToneMapping; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap;
  const cam = new T.PerspectiveCamera(40, 1.6, .05, 400), scene = new T.Scene();
  let k = Math.min(devicePixelRatio || 1, 2), seen = true, slow = 0, count = 0;
  const api = { c, gl, cam, scene, w: 1, h: 1, tall: false, resize: null, lighter: null, full: () => document.fullscreenElement === stage };
  const fit = () => {
    if (!api.full()) { const r = shape(Math.min(innerWidth, stage.parentElement.clientWidth)); stage.style.setProperty('--ratio', r); c.style.aspectRatio = r; }
    const w = c.clientWidth || 300, h = c.clientHeight || 200; api.w = w; api.h = h; api.tall = h > w;
    gl.setPixelRatio(k); gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); api.resize?.();
  };
  // Drops the picture sharpness step by step if the device cannot keep up, and then asks the game to draw less.
  api.render = dt => {
    if (!seen) return;
    if (dt > .03) slow++; if (++count === 60) { if (slow > 34 && k > .7) { k = Math.max(.7, k * .8); fit(); } else if (slow > 34 && api.lighter) { api.lighter(); api.lighter = null; } slow = count = 0; }
    gl.render(scene, cam);
  };
  api.at = e => { const r = c.getBoundingClientRect(); return new T.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); };
  api.texture = (w, h, draw, o = {}) => {
    const e = document.createElement('canvas'); e.width = w; e.height = h; draw(e.getContext('2d'), w, h);
    const t = new T.CanvasTexture(e); if (!o.data) t.colorSpace = T.SRGBColorSpace; t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy());
    if (o.repeat) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...o.repeat); } return t;
  };
  // A short burst of filtered noise: clicks, thuds and cheers are all made from this.
  let noise;
  api.sound = (freq, q, vol, len, type = 'bandpass', late = 0) => Play.audio((ac, t) => {
    if (!noise) { noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q; t += late;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.4, len * .1)); g.gain.exponentialRampToValueAtTime(.0004, t + len);
    s.connect(f).connect(g).connect(ac.destination); s.start(t, Math.random() * .5); s.stop(t + len + .02);
  });
  new ResizeObserver(fit).observe(stage); addEventListener('resize', fit); document.addEventListener('fullscreenchange', fit);
  new IntersectionObserver(e => { seen = e.at(-1).isIntersecting; }).observe(c);
  const fs = Play.$('full'); if (fs) { if (!stage.requestFullscreen) fs.hidden = true; else fs.addEventListener('click', () => { document.fullscreenElement ? document.exitFullscreen() : stage.requestFullscreen().catch(() => {}); c.focus({ preventScroll: true }); }); }
  fit(); return api;
};
