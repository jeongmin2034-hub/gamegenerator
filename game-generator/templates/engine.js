(function () {
  const W = 960, H = 540, TAU = Math.PI * 2, INK = '#1B1D2E';
  const FONT = "'Bagel Fat One','IBM Plex Sans KR',sans-serif";
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
  const ease = (t) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
  const newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  const PAL = {
    low: { sky: ['#8FD3F4', '#8FD3F4'], hill: '#6DBB8A', wall: ['#F2D9B0', '#E9A27E', '#9CC4DD'], roof: '#C9583F', win: '#5C86A6', grass: ['#72C278', '#68B66F'], path: ['#E9D3A6', '#E0C795'], road: ['#737A90', '#6B7288'], edge: '#FFFFFF', leaf: ['#4FA85C', '#F29BB8'], trunk: '#7A4B32', fog: '#8FD3F4' },
    mid: { sky: ['#3FAEF0', '#D8F4FF'], hill: '#8ACDA6', wall: ['#FFE9C7', '#F3AE88', '#A9D3EE'], roof: '#DB6A4C', win: '#6A9CC0', grass: ['#7FD07F', '#74C676'], path: ['#F6E3BC', '#EDD6A8'], road: ['#7E869E', '#767E96'], edge: '#FFFFFF', leaf: ['#4DB565', '#FF9FC0'], trunk: '#8A5638', fog: '#D8F4FF' },
    high: { sky: ['#150C42', '#FF7F5C'], hill: '#4A2370', wall: ['#3A2269', '#45287A', '#2E1D5C'], roof: '#241549', win: '#FFD35C', grass: ['#2A1D63', '#251958'], path: ['#4B3796', '#433088'], road: ['#2C2558', '#272050'], edge: '#5FE1FF', leaf: ['#5A3BB8', '#E14C9B'], trunk: '#2A174F', fog: '#E0647A' }
  };

  const CAMS = {
    back: { far: 1, hz: 200, p: (x, y) => { const t = 1 / (1 + 1.7 * Math.max(y, -0.4)); return [480 + x * 430 * t, 200 + 300 * t, t]; } },
    shoulder: { far: 1, hz: 180, p: (x, y) => { const t = 1 / (1 + 1.9 * Math.max(y, -0.4)); return [610 + x * 520 * t, 180 + 340 * t, 1.35 * t]; } },
    top: { p: (x, y) => [480 + x * 300, 500 - y * 440, 0.62] },
    quarter: { p: (x, y) => { const b = y * 2 - 1; return [470 + x * 170 + b * 300, 310 + x * 95 - b * 165, 0.66]; } },
    side: { hz: 345, p: (x, y) => [150 + y * 740, 432 - x * 56, 0.74] }
  };

  function pen(c) {
    c.lineWidth = 5; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = INK;
    const done = (f, s) => { if (f) { c.fillStyle = f; c.fill(); } if (s !== 0) c.stroke(); };
    return {
      rr: (x, y, w, h, r, f, s) => { c.beginPath(); c.roundRect(x, y, w, h, r); done(f, s); },
      el: (x, y, a, b, f, s) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, TAU); done(f, s); },
      path: (d, f, s) => { const p = new Path2D(d); if (f) { c.fillStyle = f; c.fill(p); } if (s !== 0) c.stroke(p); }
    };
  }
  const ART = {
    studentBack(c, f) {
      const { rr, el, path } = pen(c), k = f ? 1 : -1;
      rr(72, 188 - (f ? 10 : 0), 24, 40, 9, '#39415F'); rr(104, 188 - (f ? 0 : 10), 24, 40, 9, '#39415F');
      rr(68, 216 - (f ? 12 : 0), 31, 17, 8, '#FFFFFF'); rr(101, 216 - (f ? 0 : 12), 31, 17, 8, '#FFFFFF');
      rr(43, 128 + k * 5, 24, 52, 12, '#2F55F2'); rr(133, 128 - k * 5, 24, 52, 12, '#2F55F2');
      el(55, 182 + k * 5, 9, 9, '#FFCBA0'); el(145, 182 - k * 5, 9, 9, '#FFCBA0');
      rr(60, 116, 80, 82, 24, '#2F55F2');
      rr(66, 126, 68, 66, 18, '#FFC928'); rr(76, 156, 48, 27, 9, '#F2A900'); path('M80 144h40M84 164h32', null);
      el(127, 178, 7, 7, '#FF5A5F'); path('M86 126c0-14 28-14 28 0', null);
      el(50, 82, 10, 12, '#FFCBA0'); el(150, 82, 10, 12, '#FFCBA0');
      path('M50 78C46 34 76 20 98 24c6-14 20-14 22-4 28 6 34 34 30 60-2 24-18 40-50 40S52 104 50 78z', '#4A3027');
      path('M72 52c8-10 18-14 28-14M84 108c-6-8-8-14-8-22M116 108c6-8 8-14 8-22', null);
      c.lineWidth = 9; c.strokeStyle = '#FFFFFF'; path('M49 74C50 14 150 14 151 74', null); c.lineWidth = 5; c.strokeStyle = INK;
      rr(38, 68, 20, 32, 10, '#FF5A5F'); rr(142, 68, 20, 32, 10, '#FF5A5F');
    },
    studentSide(c, f) {
      const { rr, el, path } = pen(c);
      path(f ? 'M88 188l-26 30' : 'M94 188l-4 36', null); c.lineWidth = 27; path(f ? 'M88 190l-20 22M108 190l24 18' : 'M94 190l-2 26M104 190l-14 18', null);
      c.lineWidth = 18; c.strokeStyle = '#39415F'; path(f ? 'M88 190l-20 22M108 190l24 18' : 'M94 190l-2 26M104 190l-14 18', null); c.lineWidth = 5; c.strokeStyle = INK;
      if (f) { rr(48, 208, 30, 17, 8, '#FFFFFF'); rr(124, 202, 32, 17, 8, '#FFFFFF'); } else { rr(80, 216, 33, 17, 8, '#FFFFFF'); rr(66, 204, 28, 16, 8, '#FFFFFF'); }
      rr(40, 122, 46, 64, 16, '#FFC928'); rr(34, 148, 24, 30, 8, '#F2A900'); rr(70, 116, 62, 80, 24, '#2F55F2');
      el(104, 76, 48, 46, '#FFCBA0');
      path('M58 84C48 32 92 14 116 24c20-2 36 16 34 40-14 0-30-4-40-14-4 14-14 22-24 24 0 14-2 24-10 34-10-4-16-14-18-24z', '#4A3027');
      el(130, 82, 5, 9, INK, 0); el(132, 78, 2, 3, '#FFFFFF', 0); path('M126 104c6 3 10 2 14-3', null); el(118, 98, 7, 4, '#FF9E8A', 0);
      rr(78, 70, 22, 34, 11, '#FF5A5F'); c.lineWidth = 8; c.strokeStyle = '#FFFFFF'; path('M88 68C86 34 100 22 108 21', null); c.lineWidth = 5; c.strokeStyle = INK;
      rr(96, 134, 56, 22, 11, '#2F55F2'); el(154, 145, 10, 10, '#FFCBA0');
    },
    prof(c, f, boss) {
      const { rr, el, path } = pen(c), k = f ? 5 : -5, suit = boss ? '#7A1F4E' : '#54468A';
      if (boss) path('M56 126C20 160 14 200 8 226c30-4 44 6 60-4 20 10 44 10 64 0 16 10 30 0 60 4-6-26-12-66-48-100z', '#D92B4B');
      rr(72, 192, 24, 34, 8, '#2C2F48'); rr(104, 192, 24, 34, 8, '#2C2F48'); rr(66, 217, 33, 16, 8, INK); rr(101, 217, 33, 16, 8, INK);
      rr(30, 118 + k, 26, 58, 13, suit); el(43, 178 + k, 11, 11, '#FFCBA0'); path(`M40 ${186 + k}l-12 22`, null);
      rr(146, 88 - k, 26, 58, 13, suit); el(159, 84 - k, 12, 12, '#FFCBA0'); c.lineWidth = 13; path(`M152 ${84 - k}l24-34`, null); c.lineWidth = 6; c.strokeStyle = '#FF3B3B'; path(`M152 ${84 - k}l24-34`, null); c.lineWidth = 5; c.strokeStyle = INK;
      rr(52, 116, 96, 86, 26, suit); path('M78 117h44l-22 48z', '#FFFFFF'); path('M94 122h12l6 32-12 14-12-14z', '#F0433A'); path('M78 117l12 40 10 10 10-10 12-40', null);
      el(50, 74, 18, 22, '#DCE1EC'); el(150, 74, 18, 22, '#DCE1EC');
      path('M52 74C52 36 74 22 100 22s48 14 48 52c0 30-18 50-48 50S52 104 52 74z', '#FFCBA0');
      el(82, 40, 13, 6, '#FFF0DF', 0);
      el(80, 78, 17, 17, boss ? '#FF4B4B' : '#EAF6FF'); el(120, 78, 17, 17, boss ? '#FF4B4B' : '#EAF6FF'); path('M97 76h6', null);
      el(84, 80, 5, 7, INK, 0); el(116, 80, 5, 7, INK, 0); c.lineWidth = 8; path('M62 52l30 12M138 52l-30 12', null); c.lineWidth = 5;
      path('M72 104c8-12 22-10 28-4 6-6 20-8 28 4-10 6-20 4-28 0-8 4-18 6-28 0z', '#DCE1EC'); path('M90 112c4 6 16 6 20 0z', '#8C2433');
      if (boss) { path('M40 24l60-22 60 22-60 22z', '#23253A'); path('M152 26v26', null); el(152, 56, 6, 9, '#FFC928'); }
    },
    paper(c) {
      const { rr, el, path } = pen(c);
      path('M44 56h84l30 30v128H44z', '#FFFFFF'); path('M128 56v30h30z', '#CBD5E6');
      c.lineWidth = 6; c.strokeStyle = '#A9B4CA'; path('M64 166h74M64 184h74M64 202h46', null);
      c.lineWidth = 7; c.strokeStyle = '#F0333A'; el(94, 114, 34, 32, null); c.lineWidth = 12; path('M84 134V96h24M84 114h18', null);
    },
    coffee(c) {
      const { rr, el, path } = pen(c);
      path('M56 92h88l-12 136H68z', '#FFFFFF'); path('M60 124h80l-6 62H66z', '#B0693A'); rr(48, 74, 104, 22, 9, '#2B2D42'); rr(62, 56, 76, 20, 8, '#2B2D42');
      path('M106 130l-24 28h16l-6 22 26-30h-16z', '#FFD43B');
    },
    pencil(c) {
      const { rr, path } = pen(c); c.lineWidth = 8;
      rr(74, 196, 52, 32, 10, '#FF8FA3'); rr(74, 180, 52, 20, 2, '#D5DCE8'); rr(74, 72, 52, 110, 2, '#FFC928'); path('M100 74v106', null); path('M74 72l26-62 26 62z', '#FFDDB5'); path('M90 34l10-24 10 24z', INK);
    },
    carBack(c, f, col) {
      const { rr, el, path } = pen(c);
      rr(26, 190, 34, 40, 8, '#23253A'); rr(140, 190, 34, 40, 8, '#23253A'); path('M52 128l14-44c2-6 6-8 12-8h44c6 0 10 2 12 8l14 44z', col); path('M64 124l10-34h52l10 34z', '#BFE9FF'); path('M108 92l-12 30', null);
      rr(20, 122, 160, 84, 24, col); rr(20, 116, 160, 14, 7, col); rr(30, 142, 38, 22, 9, '#FF4048'); rr(132, 142, 38, 22, 9, '#FF4048'); rr(76, 156, 48, 24, 5, '#FFFFFF'); rr(34, 186, 132, 20, 9, '#2B2D42'); el(60, 202, 7, 5, '#8C93A8'); el(140, 202, 7, 5, '#8C93A8');
    },
    carSide(c, f, col) {
      const { rr, el, path } = pen(c);
      path('M8 196v-34c0-10 6-14 16-16l30-4 26-32c4-5 8-6 14-6h36c8 0 12 2 16 8l20 32 18 6c8 3 10 8 10 16v30z', col); path('M66 142l20-26h20v26zM114 116h16l16 26h-32z', '#BFE9FF'); rr(180, 156, 14, 16, 5, '#FFE27A'); rr(6, 156, 12, 18, 5, '#FF4048');
      el(50, 198, 25, 25, '#23253A'); el(150, 198, 25, 25, '#23253A'); el(50, 198, 10, 10, '#DDE3EE'); el(150, 198, 10, 10, '#DDE3EE');
    },
    carTop(c, f, col) {
      const { rr, path } = pen(c);
      rr(42, 62, 18, 40, 6, '#23253A'); rr(140, 62, 18, 40, 6, '#23253A'); rr(42, 168, 18, 40, 6, '#23253A'); rr(140, 168, 18, 40, 6, '#23253A'); rr(50, 34, 100, 194, 34, col); path('M62 96c20-16 56-16 76 0l-8 26H70z', '#BFE9FF'); rr(68, 128, 64, 50, 10, col); path('M70 186h60l6 18H64z', '#BFE9FF'); rr(60, 38, 20, 12, 5, '#FFE27A'); rr(120, 38, 20, 12, 5, '#FFE27A');
    },
    tree(c, f, a, b) {
      const { rr, el } = pen(c); rr(88, 160, 24, 72, 6, b);
      el(64, 122, 46, 42, a); el(138, 122, 46, 42, a); el(100, 76, 56, 52, a); el(100, 120, 50, 40, a, 0); c.globalAlpha = 0.35; el(82, 58, 22, 14, '#FFFFFF', 0); el(52, 108, 14, 9, '#FFFFFF', 0); c.globalAlpha = 1;
    },
    lamp(c) { const { rr, el } = pen(c); rr(95, 70, 10, 162, 4, '#3B3F5C'); rr(82, 220, 36, 13, 5, '#3B3F5C'); rr(76, 28, 48, 48, 16, '#FFF1B0'); rr(70, 20, 60, 14, 6, '#3B3F5C'); }
  };

  class Game {
    constructor(canvas, cfg) {
      this.cv = canvas; canvas.width = W; canvas.height = H; this.cx = canvas.getContext('2d');
      this.buf = newCanvas(W, H); this.small = newCanvas(120, 68); this.cache = {}; this.keys = {}; this.images = {};
      this.cfg = { genre: 'shooting', camera: 'back', quality: 'mid', mode: 'demo', hud: true, at: 5, title: '교수님 피해 도망가는 학생', art: {}, hooks: {}, palette: {}, tune: {}, ...cfg };
      this.cfg.hooks = { ...this.cfg.hooks };
      this.words = { boss: '학과장님', bossIn: '학과장님 등장!', bossDown: '종강!', hurt: '으악!', power: '카페인 각성!', win: '종강까지 버텼다!', lose: '다음 학기에 만나요', again: '스페이스를 눌러 재수강', ...this.cfg.words };
      this.tune = { lives: 3, time: 60, speed: 1, bossHp: 45, ...this.cfg.tune };
      this.still = matchMedia('(prefers-reduced-motion: reduce)');
      this.loadArt(); this.reset(this.cfg.at); this.visible = true; this.last = 0; this.clock = 0;
      if (this.cfg.mode === 'play') this.listen();
      if (this.cfg.hover) { this.cfg.paused = true; canvas.onpointerenter = () => { this.cfg.paused = false; }; canvas.onpointerleave = () => { this.cfg.paused = true; }; }
      if (document.fonts) document.fonts.ready.then(() => this.draw());
      this.io = new IntersectionObserver((e) => { this.visible = e[0].isIntersecting; }); this.io.observe(canvas);
      const loop = (t) => { this.raf = requestAnimationFrame(loop); this.tick(t); }; this.raf = requestAnimationFrame(loop);
      this.draw();
    }
    loadArt() {
      Object.entries(this.cfg.art || {}).forEach(([k, svg]) => { const im = new Image(); im.onload = () => { this.images[k] = im; this.cache = {}; this.strip = null; if (this.draw) this.draw(); }; im.src = svg.startsWith('<') ? 'data:image/svg+xml,' + encodeURIComponent(svg) : svg; });
    }
    set(next) {
      const old = this.cfg; this.cfg = { ...old, ...next };
      if (old.quality !== this.cfg.quality) { this.cache = {}; this.strip = null; }
      if (old.genre !== this.cfg.genre || old.at !== this.cfg.at || old.mode !== this.cfg.mode) this.reset(this.cfg.at);
      this.draw();
    }
    destroy() { cancelAnimationFrame(this.raf); this.io.disconnect(); if (this.off) this.off(); }
    rnd(a = 1, b) { this.seed = (this.seed * 16807) % 2147483647; const r = this.seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); }

    reset(at = 0) {
      this.seed = 4242 + Math.round(at * 7);
      Object.assign(this, { t: 0, score: 0, combo: 0, best: 0, comboT: 0, lives: this.tune.lives, boost: 0, safe: 0, cool: 0, shake: 0, stop: 0, flash: 0, scroll: 0, spawnT: 0.4, itemT: 6, over: false, boss: null, bossDone: false, foes: [], shots: [], bullets: [], items: [], parts: [], pops: [], px: 0, vx: 0, tx: null });
      this.playing = this.cfg.mode !== 'play';
      if (this.cfg.mode !== 'play') for (let i = 0; i < at * 30; i++) this.step(1 / 30);
    }
    listen() {
      const cv = this.cv, down = (e) => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyR', 'KeyM'].includes(e.code)) e.preventDefault(); else return;
        if (e.code === 'KeyM') this.mute = !this.mute;
        if (e.code === 'KeyR') this.start(); else if (!this.playing || (this.over && e.code === 'Space' && !e.repeat && this.overT > 0.8)) { if (e.code === 'Space') this.start(); }
        this.keys[e.code] = 1; this.tx = null;
      }, up = (e) => { this.keys[e.code] = 0; }, blur = () => { this.keys = {}; };
      const move = (e) => {
        const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H, p = CAMS[this.cfg.camera].p, a = p(-1, 0.03), b = p(1, 0.03), dx = b[0] - a[0], dy = b[1] - a[1];
        this.tx = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy) * 2 - 1, -1, 1);
      };
      const press = () => { cv.focus(); if (!this.playing || (this.over && this.overT > 0.8)) this.start(); this.keys.mouse = 1; }, rel = () => { this.keys.mouse = 0; };
      cv.tabIndex = 0; cv.style.outline = 'none'; cv.style.touchAction = 'none';
      const ev = { keydown: down, keyup: up, blur, pointermove: move, pointerdown: press, pointerup: rel, pointerleave: rel };
      Object.entries(ev).forEach(([k, f]) => cv.addEventListener(k, f)); this.off = () => Object.entries(ev).forEach(([k, f]) => cv.removeEventListener(k, f));
    }
    start() { this.reset(0); this.playing = true; this.keys = {}; this.run('onStart'); }
    run(name, arg) { const f = this.cfg.hooks[name]; if (f) try { f(this, arg); } catch (e) { this.cfg.hooks[name] = null; console.warn('custom.js', e); } }
    beep(f, d = 0.08, type = 'square', to = f, v = 0.05) {
      if (this.cfg.mode !== 'play' || this.mute) return;
      try { const a = this.ac = this.ac || new AudioContext(), o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(f, a.currentTime); o.frequency.exponentialRampToValueAtTime(to, a.currentTime + d); g.gain.setValueAtTime(v, a.currentTime); g.gain.exponentialRampToValueAtTime(0.0001, a.currentTime + d); o.connect(g).connect(a.destination); o.start(); o.stop(a.currentTime + d); } catch (e) { this.mute = true; }
    }

    tick(now) {
      if (!this.visible) { this.last = now; return; }
      const gap = this.cfg.mode === 'play' && this.playing ? 0 : Math.max(30, (this.cost || 0) * 5); if (now - this.last < gap) return;
      const dt = Math.min((now - this.last) / 1000, 0.05); this.last = now;
      if (this.still.matches && this.cfg.mode !== 'play') return;
      if (this.cfg.paused) return;
      this.clock += dt;
      if (this.cfg.mode === 'trailer') this.trailer(dt); else if (this.playing) this.step(dt); else this.scroll += dt * 0.3;
      const t0 = performance.now(); this.draw(); this.cost = lerp(this.cost || 0, performance.now() - t0, 0.1);
    }
    burst(x, y, n, cols, pow = 1) { const [sx, sy, s] = CAMS[this.cfg.camera].p(x, y); for (let i = 0; i < n; i++) { const a = this.rnd(TAU), v = this.rnd(60, 330) * pow; this.parts.push({ x: sx, y: sy - 50 * s, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, r: this.rnd(3, 9) * (0.6 + s * 0.6), l: this.rnd(0.35, 0.8), m: 0.8, c: cols[i % cols.length], sq: i % 3 === 0, a }); } }
    pop(x, y, text, c = '#FFFFFF', size = 26) { const [sx, sy, s] = CAMS[this.cfg.camera].p(x, y); this.pops.push({ x: clamp(sx, 110, 850), y: sy - 110 * s - 14, text, c, size, l: 0.9 }); }
    add(n, x, y, label) { this.combo++; this.comboT = 2.4; this.best = Math.max(this.best, this.combo); const g = Math.round(n * (1 + Math.min(this.combo, 20) * 0.1)); this.score += g; this.pop(x, y, (label ? label + ' ' : '') + '+' + g, this.combo > 9 ? '#FFD43B' : '#FFFFFF', 24 + Math.min(this.combo, 14)); }
    hurt(x, y) {
      if (this.safe > 0) return; this.safe = 1.4; this.combo = 0; this.shake = 1; this.flash = 0.35; this.stop = 0.09; this.lives--; this.burst(x, y, 24, ['#FF4B4B', '#FFFFFF', '#FFD43B'], 1.2); this.pop(x, y, this.words.hurt, '#FF6B6B', 40); this.beep(190, 0.3, 'sawtooth', 50, 0.09); this.run('onHit');
      if (this.lives <= 0) { if (this.cfg.mode === 'play') this.finish(); else this.lives = this.tune.lives; }
    }
    finish() { this.over = true; this.overT = 0; this.beep(520, 0.5, 'triangle', 130, 0.09); }

    step(dt) {
      if (this.over) { this.overT += dt; this.fx(dt); return; }
      if (this.stop > 0) { this.stop -= dt; return; }
      this.t += dt; const race = this.cfg.genre === 'racing', side = this.cfg.camera === 'side', K = this.keys;
      const pace = (1 + this.t / 70) * this.tune.speed, fast = this.boost > 0 ? 1.7 : 1, run = (race ? 1.25 : 0.55) * pace * fast;
      this.scroll += dt * run; this.boost -= dt; this.safe -= dt; this.cool -= dt; this.comboT -= dt; if (this.comboT <= 0) this.combo = 0;
      let dir = 0;
      if (this.cfg.mode === 'play') { dir = side ? (K.ArrowUp ? 1 : 0) - (K.ArrowDown ? 1 : 0) + (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0) : (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0); if (!dir && this.tx !== null) dir = clamp((this.tx - this.px) * 7, -1, 1); }
      else {
        const bad = this.shots.concat(race ? this.foes : []).filter((s) => s.y < 0.5 && s.y > 0 && Math.abs(s.x - this.px) < 0.34).sort((a, b) => a.y - b.y)[0], good = this.items[0] || (race ? null : this.foes[0] || this.boss);
        if (bad) dir = this.px > 0.72 ? -1 : this.px < -0.72 ? 1 : bad.x > this.px ? -1 : 1; else if (good) dir = clamp((good.x - this.px) * 4, -1, 1); else dir = clamp(-this.px * 2, -1, 1);
      }
      this.vx = lerp(this.vx, clamp(dir, -1, 1) * (1.55 * (this.boost > 0 ? 1.25 : 1)), Math.min(1, dt * 11)); this.px = clamp(this.px + this.vx * dt, -1, 1);
      if (race) this.race(dt, run, pace); else this.shoot(dt, pace);
      this.itemT -= dt; if (this.itemT <= 0) { this.itemT = this.rnd(8, 11); this.items.push({ x: this.rnd(-0.8, 0.8), y: 1.3 }); }
      this.items = this.items.filter((i) => { i.y -= dt * 0.5; if (i.y < 0.07 && Math.abs(i.x - this.px) < 0.24) { this.boost = 4; this.burst(i.x, i.y, 22, ['#FFD43B', '#FFFFFF', '#FF9F43']); this.pop(this.px, 0.05, this.words.power, '#FFD43B', 38); this.beep(420, 0.28, 'triangle', 1250, 0.09); this.run('onItem', i); return false; } return i.y > -0.12; });
      if (this.boost > 0 || race) { const [sx, sy, s] = CAMS[this.cfg.camera].p(this.px, 0); if (this.rnd() < 0.7) this.parts.push({ x: sx + this.rnd(-26, 26) * s, y: sy - 8, vx: this.rnd(-30, 30), vy: this.rnd(10, 60), r: this.rnd(4, 9) * s, l: 0.35, m: 0.35, c: this.boost > 0 ? '#FFD43B' : '#FFFFFF', a: 0 }); }
      this.run('onUpdate', dt); this.fx(dt);
      if (this.t >= this.tune.time) { if (this.cfg.mode === 'play') this.finish(); else this.reset(this.cfg.at); }
    }
    shoot(dt, pace) {
      const want = this.t < 12 ? 2 : 3; this.spawnT -= dt;
      if (!this.boss && this.foes.length < want && this.spawnT <= 0) { this.spawnT = 0.8; this.foes.push({ x: this.rnd(-0.9, 0.9), y: 1.7, to: this.rnd(0.72, 1.05), hp: 4, ph: this.rnd(TAU), f: this.rnd(0.6, 1.5), hit: 0 }); }
      if (this.t > this.tune.time * 0.57 && !this.bossDone && !this.boss) { this.foes = []; this.boss = { x: 0, y: 2, to: 0.9, hp: this.tune.bossHp, max: this.tune.bossHp, ph: 0, f: 1.2, hit: 0, boss: 1 }; this.shake = 0.7; this.pop(0, 0.7, this.words.bossIn, '#FF6B6B', 48); this.beep(90, 0.7, 'sawtooth', 45, 0.1); }
      const all = this.boss ? [this.boss] : this.foes;
      all.forEach((e) => {
        e.y = lerp(e.y, e.to, dt * 2); e.ph += dt; e.hit -= dt; e.x = clamp(e.x + Math.sin(e.ph * (e.boss ? 1.1 : 1.6)) * dt * 0.55, -0.95, 0.95); e.f -= dt;
        if (e.f <= 0 && e.y < 1.3) { e.f = (e.boss ? 0.95 : 1.9) / pace; const n = e.boss ? [-0.42, 0, 0.42] : [0]; n.forEach((o) => this.shots.push({ x: e.x, y: e.y - 0.05, vx: ((this.px + o) - e.x) * 0.55, v: 0.5 * pace, r: this.rnd(TAU), hot: e.boss })); }
      });
      const fire = this.cfg.mode === 'play' ? this.keys.Space || this.keys.mouse : true;
      if (fire && this.cool <= 0) { this.cool = this.boost > 0 ? 0.1 : 0.17; (this.boost > 0 ? [-0.2, 0, 0.2] : [0]).forEach((v) => this.bullets.push({ x: this.px, y: 0.1, vx: v })); this.beep(880, 0.05, 'square', 430, 0.022); }
      this.bullets = this.bullets.filter((b) => {
        b.y += dt * 1.9; b.x += b.vx * dt * 1.6; if (b.y > 1.5) return false;
        const s = this.shots.find((q) => Math.abs(q.x - b.x) < 0.15 && Math.abs(q.y - b.y) < 0.07); if (s) { this.shots.splice(this.shots.indexOf(s), 1); this.burst(s.x, s.y, 12, ['#FFFFFF', '#FFFFFF', '#FF5A5F']); this.add(10, s.x, s.y); this.beep(620, 0.07, 'triangle', 980, 0.05); return false; }
        const e = all.find((q) => Math.abs(q.x - b.x) < (q.boss ? 0.3 : 0.18) && Math.abs(q.y - b.y) < 0.08);
        if (e) { e.hp--; e.hit = 0.1; this.burst(b.x, b.y, 4, ['#FFD43B', '#FFFFFF'], 0.6); if (e.hp <= 0) this.kill(e); return false; } return true;
      });
      this.shots = this.shots.filter((s) => {
        s.y -= dt * s.v; s.x += s.vx * dt; s.r += dt * 5; const d = Math.abs(s.x - this.px);
        if (s.y < 0.06 && s.y > -0.03 && d < 0.15) { this.hurt(s.x, s.y); return false; }
        if (s.y < 0 && !s.near && d < 0.3 && this.safe <= 0) { s.near = 1; this.add(20, this.px, 0.05, '아슬아슬'); } return s.y > -0.15;
      });
    }
    kill(e) {
      const b = e.boss; this.burst(e.x, e.y, b ? 80 : 26, ['#FFD43B', '#FF5A5F', '#FFFFFF', '#5FD0FF'], b ? 1.9 : 1.1); this.shake = b ? 1.3 : 0.45; this.stop = b ? 0.22 : 0.05; this.add(b ? 1500 : 100, e.x, e.y, b ? this.words.bossDown : ''); this.beep(b ? 240 : 330, b ? 0.6 : 0.16, 'sawtooth', 70, 0.08);
      if (b) { this.boss = null; this.bossDone = true; this.shots = []; this.spawnT = 2; } else this.foes = this.foes.filter((f) => f !== e);
    }
    race(dt, run, pace) {
      this.score += dt * 60 * (this.boost > 0 ? 2 : 1); this.spawnT -= dt; const lanes = [-0.72, 0, 0.72];
      if (this.spawnT <= 0) { this.spawnT = this.rnd(0.55, 0.95) / pace; const free = Math.floor(this.rnd(3)); lanes.forEach((x, i) => { if (i !== free && this.rnd() < 0.55) this.foes.push({ x, y: 1.9 + this.rnd(0.2), c: Math.floor(this.rnd(4)) }); }); }
      this.foes = this.foes.filter((e) => {
        e.y -= dt * run * 0.62; const d = Math.abs(e.x - this.px);
        if (e.y < 0.09 && e.y > -0.05 && d < 0.32) { if (this.boost > 0) { this.burst(e.x, e.y, 26, ['#FFD43B', '#FF9F43', '#FFFFFF'], 1.3); this.shake = 0.6; this.add(150, e.x, e.y, '돌파'); return false; } this.hurt(e.x, e.y); return false; }
        if (e.y < 0 && !e.near && d < 0.5) { e.near = 1; this.add(40, this.px, 0.05, '아슬아슬'); } return e.y > -0.35;
      });
    }
    fx(dt) {
      this.shake = Math.max(0, this.shake - dt * 2.6); this.flash = Math.max(0, this.flash - dt);
      this.parts = this.parts.filter((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.a += dt * 6; return (p.l -= dt) > 0; }).slice(-260);
      this.pops = this.pops.filter((p) => { p.y -= dt * 46; return (p.l -= dt) > 0; }).slice(-9);
    }

    sprite(name, f = 0, a, b) {
      const q = this.cfg.quality, key = name + f + a + b; if (this.cache[key]) return this.cache[key];
      const s = 1.6, c = newCanvas(200 * s, 240 * s), x = c.getContext('2d'); x.scale(s, s);
      const me = name.startsWith('student') || (name.startsWith('car') && a === '#2F55F2');
      const custom = this.images[me ? 'player' : name === 'prof' ? (a ? 'boss' : 'enemy') : name.startsWith('car') ? 'enemy' : { paper: 'threat', pencil: 'bullet', coffee: 'item', tree: 'propA', lamp: 'propB' }[name]];
      if (custom) x.drawImage(custom, 0, 0, 200, 240); else ART[name](x, f, a, b);
      if (q !== 'low') {
        x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(20, 0, 190, 240);
        if (q === 'high') { g.addColorStop(0, 'rgba(95,225,255,.42)'); g.addColorStop(0.35, 'rgba(60,20,120,.12)'); g.addColorStop(1, 'rgba(255,60,150,.4)'); } else { g.addColorStop(0, 'rgba(255,255,255,.26)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,20,90,.3)'); }
        x.fillStyle = g; x.fillRect(0, 0, 200, 240);
      }
      return (this.cache[key] = c);
    }
    glow(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
    backdrop(c, P, hz, shift) {
      const q = this.cfg.quality, hi = q === 'high', g = c.createLinearGradient(0, 0, 0, hz + 30); g.addColorStop(0, P.sky[0]); if (hi) g.addColorStop(0.55, '#5B2387'); g.addColorStop(1, P.sky[1]); c.fillStyle = g; c.fillRect(-40, -40, W + 80, hz + 90);
      if (hi) { c.fillStyle = '#FFFFFF'; for (let i = 0; i < 60; i++) { c.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(i * 7 + this.clock * 1.5)); c.fillRect((i * 163) % W, (i * 71) % (hz * 0.62), 2.4, 2.4); } c.globalAlpha = 1; c.fillStyle = '#FFF3CF'; c.beginPath(); c.arc(770, 70, 32, 0, TAU); c.fill(); this.glow(c, 770, 70, 150, '#FFCF8A', 0.55); }
      else if (q === 'mid') { this.glow(c, 170, 60, 210, '#FFF6C9', 0.75); c.fillStyle = '#FFFFFF'; for (let i = 0; i < 5; i++) { const x = ((i * 260 + this.clock * 9) % 1240) - 140, y = 44 + (i * 47) % 78, s = 0.7 + (i % 3) * 0.25; c.globalAlpha = 0.9; c.beginPath(); c.ellipse(x, y, 58 * s, 17 * s, 0, 0, TAU); c.ellipse(x - 24 * s, y - 12 * s, 27 * s, 21 * s, 0, 0, TAU); c.ellipse(x + 16 * s, y - 17 * s, 33 * s, 27 * s, 0, 0, TAU); c.fill(); } c.globalAlpha = 1; }
      if (!this.strip) this.strip = this.makeStrip(P); const w = 1400, x = -((shift % w) + w) % w; for (let i = 0; i < 3; i++) c.drawImage(this.strip, x + i * w, hz + 16 - 260);
    }
    makeStrip(P) {
      const s = newCanvas(1400, 260), c = s.getContext('2d'), lo = this.cfg.quality === 'low', hi = this.cfg.quality === 'high';
      if (this.images.scenery) { c.drawImage(this.images.scenery, 0, 0, 1400, 260); return s; }
      c.fillStyle = P.hill; c.beginPath(); c.moveTo(0, 260); for (let x = 0; x <= 1400; x += 10) c.lineTo(x, 178 - Math.sin(x / 1400 * TAU * 2) * 24 - Math.sin(x / 1400 * TAU * 5) * 13); c.lineTo(1400, 260); c.fill();
      [[20, 150, 84, 0], [190, 110, 134, 2], [320, 180, 76, 1], [520, 128, 112, 0], [668, 64, 176, 1], [752, 128, 112, 0], [900, 120, 150, 2], [1040, 180, 82, 1], [1240, 130, 106, 0]].forEach(([x, w, h, k]) => {
        const y = 260 - h; c.fillStyle = P.wall[k]; c.fillRect(x, y, w, h); c.fillStyle = hi ? 'rgba(255,110,120,.22)' : 'rgba(60,40,90,.12)'; c.fillRect(x + w * 0.72, y, w * 0.28, h);
        c.fillStyle = P.roof; if (k === 1 && w < 80) { c.beginPath(); c.moveTo(x - 8, y); c.lineTo(x + w / 2, y - 46); c.lineTo(x + w + 8, y); c.fill(); c.fillStyle = hi ? '#FFE9A8' : '#FFFFFF'; c.beginPath(); c.arc(x + w / 2, y + 28, 18, 0, TAU); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.beginPath(); c.moveTo(x + w / 2, y + 16); c.lineTo(x + w / 2, y + 28); c.lineTo(x + w / 2 + 9, y + 32); c.stroke(); } else c.fillRect(x - 5, y - 9, w + 10, 11);
        for (let a = x + 13; a < x + w - 14; a += 24) for (let b = y + (w < 80 ? 58 : 14); b < 236; b += 26) { if (hi && (a * 7 + b * 3) % 5 < 2) continue; c.fillStyle = P.win; c.fillRect(a, b, 13, 15); if (!lo && !hi) { c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(a, b, 5, 15); } }
      });
      if (!lo) { const g = c.createLinearGradient(0, 150, 0, 260); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, P.fog); c.globalCompositeOperation = 'source-atop'; c.globalAlpha = 0.55; c.fillStyle = g; c.fillRect(0, 0, 1400, 260); }
      return s;
    }
    floor(c, P, cam) {
      const p = cam.p, race = this.cfg.genre === 'racing', step = 0.3, off = this.scroll % (step * 2), n0 = cam.far ? -1 : -3, n1 = cam.far ? 26 : 10, way = race ? P.road : P.path;
      const poly = (x1, x2, y1, y2, f) => { const a = p(x1, y1), b = p(x2, y1), d = p(x2, y2), e = p(x1, y2); c.fillStyle = f; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineTo(d[0], d[1]); c.lineTo(e[0], e[1]); c.fill(); };
      const far = cam.far ? 9 : 5; if (cam.hz) { c.fillStyle = P.grass[0]; c.fillRect(-40, cam.hz + 10, W + 80, H); }
      for (let i = n1; i >= n0; i--) { const y1 = i * step - off, y2 = y1 + step + 0.006, k = ((i % 2) + 2) % 2, side = this.cfg.camera === 'side' ? 1.45 : far; poly(-far, side, y1, y2, P.grass[k]); poly(-1.24, 1.24, y1, y2, P.edge); poly(-1.18, 1.18, y1, y2, way[k]); if (race && k) { poly(-0.38, -0.34, y1, y2, P.edge); poly(0.34, 0.38, y1, y2, P.edge); } }
      if (cam.far && this.cfg.quality !== 'low') { const g = c.createLinearGradient(0, cam.hz + 6, 0, cam.hz + 90); g.addColorStop(0, P.fog); g.addColorStop(1, 'rgba(255,255,255,0)'); c.globalAlpha = 0.8; c.fillStyle = g; c.fillRect(-40, cam.hz + 6, W + 80, 90); c.globalAlpha = 1; }
    }
    draw() {
      const q = this.cfg.quality, P = { ...PAL[q], ...this.cfg.palette }, cam = CAMS[this.cfg.camera], lo = q === 'low', hi = q === 'high', race = this.cfg.genre === 'racing', main = this.cx, R = lo ? 0.25 : 1;
      if (this.buf.width !== W * R) { this.buf.width = W * R; this.buf.height = H * R; }
      const c = this.buf.getContext('2d'); c.setTransform(R, 0, 0, R, 0, 0); c.imageSmoothingEnabled = !lo;
      const sh = this.shake * this.shake * 15; c.save(); c.translate(480, 270); const z = (this.zoom || 1) * (1 + (this.boost > 0 ? 0.025 : 0)); c.scale(z, z); c.rotate((sh ? Math.sin(this.t * 70) * sh * 0.0012 : 0) - (cam.far ? this.vx * 0.008 : 0)); c.translate(-480 + Math.sin(this.t * 91) * sh, -270 + Math.cos(this.t * 77) * sh);
      if (cam.hz) this.backdrop(c, P, cam.hz, cam.far ? this.px * 26 : this.scroll * 150); this.floor(c, P, cam);
      const list = [], put = (name, x, y, h, o = {}) => { const v = cam.p(x, y); list.push({ name, v, h, ...o }); };
      const gap = 0.6, o2 = this.scroll % (gap * 4); for (let i = cam.far ? 12 : 7; i >= -4; i--) { const y = i * gap - o2, k = ((i % 4) + 4) % 4; if (y < -0.3 && cam.far) continue; const s = this.cfg.camera === 'side' ? [1.36] : [-1.52, 1.52]; s.forEach((x, j) => { if ((k + j) % 2) put('tree', x * (1 + (k === 3 ? 0.2 : 0)), y, 250, { a: P.leaf[(k + j) % 4 === 1 ? 1 : 0], b: P.trunk }); else put('lamp', x, y, 230, { lamp: 1 }); }); }
      const cols = ['#FF6B6B', '#FFB02E', '#9B6BFF', '#2EC4B6'], view = this.cfg.camera === 'side' ? 'carSide' : this.cfg.camera === 'top' ? 'carTop' : 'carBack', stepF = Math.floor(this.scroll * 13) % 2;
      this.foes.forEach((e) => race ? put(view, e.x, e.y, 215, { a: cols[e.c], light: '#FF4048' }) : put('prof', e.x, e.y, 205, { f: Math.floor(e.ph * 5) % 2, hit: e.hit > 0 }));
      if (this.boss) put('prof', this.boss.x, this.boss.y, 370, { f: Math.floor(this.boss.ph * 4) % 2, a: 1, hit: this.boss.hit > 0, light: '#FF2F5E' });
      this.shots.forEach((s) => put('paper', s.x, s.y, 105, { rot: Math.sin(s.r) * 0.5, up: 34, light: s.hot ? '#FF4B4B' : 0 })); this.items.forEach((i) => put('coffee', i.x, i.y, 115, { up: 16 + Math.sin(this.clock * 5) * 9, light: '#FFD43B' }));
      this.bullets.forEach((b) => { const a = cam.p(b.x, b.y), d = cam.p(b.x + b.vx * 0.05, b.y + 0.06); put('pencil', b.x, b.y, 74, { rot: Math.atan2(d[1] - a[1], d[0] - a[0]) + Math.PI / 2, up: 46, noShadow: 1, light: '#FFD43B', from: cam.p(b.x - b.vx * 0.08, b.y - 0.1) }); });
      if (!(this.safe > 0 && Math.floor(this.safe * 14) % 2 && this.playing)) race ? put(view, this.px, 0.03, 235, { a: '#2F55F2', me: 1, rot: this.vx * (cam.far ? 0.06 : 0) }) : put(this.cfg.camera === 'side' ? 'studentSide' : 'studentBack', this.px, 0.03, 225, { f: stepF, me: 1, rot: this.vx * 0.09, bob: stepF * 5 });
      list.sort((a, b) => a.v[1] - b.v[1]).forEach((e) => {
        const [x, y, s] = e.v, h = e.h * s, w = h * 200 / 240, up = (e.up || 0) * s + (e.bob || 0) * s; if (x < -200 || x > W + 200 || y - h > H + 60 || h < 5) return;
        if (!e.noShadow) { c.fillStyle = hi ? 'rgba(10,4,40,.5)' : 'rgba(40,30,80,.24)'; if (!lo) { c.beginPath(); c.ellipse(x, y, w * 0.34, w * 0.1, 0, 0, TAU); c.fill(); } }
        if (hi && (e.light || e.lamp || e.me)) this.glow(c, x, e.lamp ? y - h * 0.78 : y - h * 0.4 - up, h * (e.lamp ? 0.62 : 0.72), e.lamp ? '#FFC670' : e.light || '#5FE1FF', e.lamp ? 0.75 : 0.42);
        if (e.from && !lo) { const g = c.createLinearGradient(e.from[0], e.from[1] - up, x, y - up); g.addColorStop(0, 'rgba(255,212,59,0)'); g.addColorStop(1, 'rgba(255,212,59,.85)'); c.strokeStyle = g; c.lineWidth = 11 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(e.from[0], e.from[1] - up); c.lineTo(x, y - up); c.stroke(); }
        c.save(); c.translate(x, y - up); if (e.rot) { c.translate(0, -h * 0.45); c.rotate(e.rot); c.translate(0, h * 0.45); } const im = this.sprite(e.name, e.f || 0, e.a, e.b); c.drawImage(im, -w / 2, -h * 0.98, w, h); if (e.hit) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.75; c.drawImage(im, -w / 2, -h * 0.98, w, h); c.drawImage(im, -w / 2, -h * 0.98, w, h); } c.restore();
      });
      this.parts.forEach((p) => { c.globalAlpha = clamp(p.l / p.m * 1.4, 0, 1); c.fillStyle = p.c; if (hi) c.globalCompositeOperation = 'lighter'; if (p.sq) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillRect(-p.r, -p.r * 0.7, p.r * 2, p.r * 1.4); c.restore(); } else { c.beginPath(); c.arc(p.x, p.y, p.r * clamp(p.l / p.m + 0.3, 0, 1), 0, TAU); c.fill(); } }); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      if ((this.boost > 0 || race) && !lo) { c.strokeStyle = '#FFFFFF'; c.lineWidth = 3; c.globalAlpha = this.boost > 0 ? 0.55 : 0.2; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + Math.sin(i * 9.7) * 0.2, r = 370 + ((i * 97 + this.clock * 900) % 190); c.beginPath(); c.moveTo(480 + Math.cos(a) * r, 270 + Math.sin(a) * r * 0.72); c.lineTo(480 + Math.cos(a) * (r + 90), 270 + Math.sin(a) * (r + 90) * 0.72); c.stroke(); } c.globalAlpha = 1; }
      c.restore();
      main.setTransform(1, 0, 0, 1, 0, 0); main.imageSmoothingEnabled = !lo; main.drawImage(this.buf, 0, 0, W, H);
      if (hi) { const b = this.small.getContext('2d'); b.drawImage(this.buf, 0, 0, 120, 68); main.save(); main.globalCompositeOperation = 'lighter'; main.globalAlpha = 0.26; main.drawImage(this.small, 0, 0, W, H); main.restore(); }
      if (!lo) { if (!this.vig) { const g = main.createRadialGradient(480, 260, 300, 480, 270, 640); g.addColorStop(0, 'rgba(20,8,50,0)'); g.addColorStop(1, 'rgba(20,8,50,.5)'); this.vig = g; } main.fillStyle = this.vig; main.fillRect(0, 0, W, H); }
      if (this.flash > 0) { main.fillStyle = `rgba(255,50,60,${this.flash})`; main.fillRect(0, 0, W, H); }
      this.pops.forEach((p) => this.text(p.text, p.x, p.y, p.size * (1 + Math.max(0, p.l - 0.75) * 2.6), p.c, 'center', clamp(p.l * 3, 0, 1)));
      if (this.cfg.mode === 'trailer') this.captions(); else if (this.cfg.hud) this.hud();
    }
    text(s, x, y, size, col = '#FFFFFF', al = 'left', a = 1, sw = 0.24) { const c = this.cx; c.save(); c.globalAlpha = a; c.font = `${Math.round(size)}px ${FONT}`; c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * sw; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); c.restore(); }
    hud() {
      const c = this.cx, left = Math.max(0, this.tune.time - this.t);
      if (!this.playing) { c.fillStyle = 'rgba(20,12,50,.45)'; c.fillRect(0, 0, W, H); this.text(this.cfg.title, 480, 215, 58, '#FFFFFF', 'center'); this.text('클릭하거나 스페이스를 눌러 시작', 480, 300, 28, '#FFD43B', 'center', 0.75 + Math.sin(this.clock * 4) * 0.25); return; }
      this.text(Math.floor(this.score).toLocaleString(), 28, 42, 40); if (this.combo > 1) this.text(this.combo + ' 콤보', 28, 84, 24 + Math.min(this.combo, 12), this.combo > 9 ? '#FF8A3D' : '#FFD43B');
      c.fillStyle = INK; c.beginPath(); c.roundRect(330, 26, 300, 24, 12); c.fill(); c.fillStyle = left < 10 ? '#FF5A5F' : '#FFD43B'; c.beginPath(); c.roundRect(335, 31, Math.max(14, 290 * left / this.tune.time), 14, 7); c.fill(); this.text(Math.ceil(left) + '초', 480, 66, 21, '#FFFFFF', 'center');
      for (let i = 0; i < this.tune.lives; i++) { const x = 928 - (this.tune.lives - 1 - i) * 40, h = new Path2D('M0 12C-26-6-14-24 0-12 14-24 26-6 0 12z'); c.save(); c.translate(x, 44); c.fillStyle = i < this.lives ? '#FF4B5C' : '#4B4F6B'; c.strokeStyle = INK; c.lineWidth = 5; c.stroke(h); c.fill(h); c.restore(); }
      if (this.boss) { const b = this.boss; c.fillStyle = INK; c.beginPath(); c.roundRect(230, 92, 500, 24, 12); c.fill(); c.fillStyle = '#FF3B5C'; c.beginPath(); c.roundRect(235, 97, Math.max(14, 490 * b.hp / b.max), 14, 7); c.fill(); this.text(this.words.boss, 480, 104, 20, '#FFFFFF', 'center'); }
      if (this.over) {
        const v = this.score * (this.cfg.genre === 'racing' ? 2.4 : 1), g = v > 12000 ? 'A+' : v > 8000 ? 'A' : v > 4500 ? 'B+' : v > 2000 ? 'C' : 'F', k = ease(this.overT * 2.4); c.fillStyle = `rgba(20,12,50,${0.68 * k})`; c.fillRect(0, 0, W, H);
        this.text(this.lives > 0 ? this.words.win : this.words.lose, 480, 128, 46, '#FFFFFF', 'center', k); this.text(g, 480, 262, 170 * (2 - k), g === 'F' ? '#FF5A5F' : '#FFD43B', 'center', k); this.text(`${Math.floor(this.score).toLocaleString()}점 · 최고 ${this.best}콤보`, 480, 392, 30, '#FFFFFF', 'center', k); this.text(this.words.again, 480, 450, 24, '#5FE1FF', 'center', k);
      }
    }
    trailer(dt) {
      const cuts = this.cfg.cuts || TRAILER, total = cuts.reduce((s, k) => s + k.len, 0); this.tt = ((this.tt || 0) + dt) % total; let t = this.tt, i = 0; while (t > cuts[i].len) t -= cuts[i++].len;
      if (i !== this.cut) { this.cut = i; const k = cuts[i]; this.cfg.camera = k.camera; this.reset(k.at); if (k.boost) this.boost = 9; this.cutFlash = 1; }
      const k = cuts[i]; this.cutT = t; this.zoom = lerp(k.zoom[0], k.zoom[1], ease(t / k.len)); this.cutFlash = Math.max(0, this.cutFlash - dt * 4); this.step(k.slow ? dt * k.slow : dt);
      if (this.cfg.onTime) this.cfg.onTime(this.tt, total);
    }
    captions() {
      const c = this.cx, cuts = this.cfg.cuts || TRAILER, k = cuts[this.cut || 0], t = this.cutT || 0, a = ease(t * 3.2), out = clamp((k.len - t) * 5, 0, 1);
      c.fillStyle = '#0D0920'; c.fillRect(0, 0, W, 38); c.fillRect(0, H - 38, W, 38);
      if (k.title) { c.fillStyle = `rgba(13,9,32,${0.42 * a})`; c.fillRect(0, 0, W, H); this.text(k.text, 480, 246, 70 * (1.7 - 0.7 * a), '#FFFFFF', 'center', a * out); if (k.sub) this.text(k.sub, 480, 326, 30, '#FFD43B', 'center', ease((t - 0.35) * 3) * out); }
      else { const x = lerp(-420, 54, a); c.save(); c.globalAlpha = out; c.font = `46px ${FONT}`; const w = c.measureText(k.text).width; c.translate(x, 408); c.transform(1, 0, -0.16, 1, 0, 0); c.fillStyle = '#FFD43B'; c.fillRect(-16, -38, w + 44, 76); c.fillStyle = INK; c.textBaseline = 'middle'; c.fillText(k.text, 6, 3); c.restore(); }
      if (this.cutFlash > 0) { c.fillStyle = `rgba(255,255,255,${this.cutFlash * 0.85})`; c.fillRect(0, 0, W, H); }
    }
  }
  const TRAILER = [
    { len: 2.8, camera: 'shoulder', at: 6, zoom: [1.25, 1.05], slow: 0.45, title: 1, text: '이번 학기, 살아남아라' },
    { len: 2.8, camera: 'back', at: 16, zoom: [1, 1.1], text: '쏟아지는 과제 폭탄' },
    { len: 2.6, camera: 'side', at: 20, zoom: [1.08, 1], text: '연필 하나로 반격' },
    { len: 2.6, camera: 'quarter', at: 24, zoom: [1.1, 1.22], boost: 1, text: '커피 마시고 각성' },
    { len: 3, camera: 'shoulder', at: 36.5, zoom: [1, 1.18], text: '최종 보스, 학과장님' },
    { len: 3.2, camera: 'back', at: 28, zoom: [1.2, 1], slow: 0.35, title: 1, text: '교수님 피해 도망가는 학생', sub: '지금 바로 플레이' }
  ];
  function poster(cv, cfg = {}) {
    cv.width = W; cv.height = H; const g = Object.create(Game.prototype), c = cv.getContext('2d'); Object.assign(g, { draw: null, cfg: { quality: 'high', art: {}, ...cfg }, cache: {}, images: {}, clock: 0, cx: c }); g.loadArt();
    const still = matchMedia('(prefers-reduced-motion: reduce)'), small = newCanvas(120, 68), P = { ...PAL.high, ...cfg.palette }; let last = 0, raf, seen = true, cost = 0;
    const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; }); io.observe(cv);
    const spr = (name, x, y, h, rot, f, a) => { const w = h / 1.2; c.save(); c.translate(x, y - h / 2); c.rotate(rot || 0); c.drawImage(g.sprite(name, f || 0, a), -w / 2, -h / 2, w, h); c.restore(); };
    const draw = () => {
      const t = g.clock, bx = 650, by = 240; c.setTransform(1, 0, 0, 1, 0, 0); g.backdrop(c, P, 330, t * 14);
      const f = c.createLinearGradient(0, 330, 0, H); f.addColorStop(0, '#E0647A'); f.addColorStop(0.25, '#5B3AA6'); f.addColorStop(1, '#1C124A'); c.fillStyle = f; c.fillRect(0, 338, W, H);
      c.save(); c.translate(bx, by); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { c.rotate(TAU / 18); c.fillStyle = `rgba(255,120,90,${i % 2 ? 0.05 : 0.13})`; c.beginPath(); c.moveTo(0, 0); c.lineTo(1100, -90 - Math.sin(t + i) * 26); c.lineTo(1100, 90); c.fill(); } c.restore();
      g.glow(c, bx, by, 420, '#FF2F5E', 0.85); spr('prof', bx, 600 + Math.sin(t * 1.6) * 7, 580, Math.sin(t * 0.8) * 0.02, 0, 1);
      for (let i = 0; i < 17; i++) { const z = (i / 17 + t * 0.16) % 1, a = i * 2.4 + 0.5, d = 130 + z * z * 900; c.globalAlpha = clamp(z * 5, 0, 1); spr('paper', bx + Math.cos(a) * d, by + 90 + Math.sin(a) * d * 0.62, 40 + z * z * 230, t * (i % 2 ? 1 : -1) + i); } c.globalAlpha = 1;
      const k = Math.floor(t * 9) % 2; c.fillStyle = 'rgba(10,4,40,.55)'; c.beginPath(); c.ellipse(230, 402, 105, 17, 0, 0, TAU); c.fill(); g.glow(c, 230, 290, 200, '#5FE1FF', 0.6); c.save(); c.translate(460, 0); c.scale(-1, 1); spr('studentSide', 230, 408 - k * 9, 270, 0.09, k); c.restore();
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; for (let i = 0; i < 16; i++) { const x = W + 200 - ((i * 173 + t * 1500) % 1400), y = 60 + (i * 97) % 440; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 130, y); c.stroke(); }
      small.getContext('2d').drawImage(cv, 0, 0, 120, 68); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.24; c.drawImage(small, 0, 0, W, H); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    };
    g.clock = 1.3; draw();
    const loop = (n) => { raf = requestAnimationFrame(loop); if (!seen || still.matches || n - last < Math.max(33, cost * 5)) return; g.clock += Math.min(0.06, (n - last) / 1000); last = n; const a = performance.now(); draw(); cost = lerp(cost, performance.now() - a, 0.1); }; raf = requestAnimationFrame(loop);
    return { destroy: () => { cancelAnimationFrame(raf); io.disconnect(); }, set: () => {} };
  }
  function drawSprite(canvas, name, quality, f, a, b) { canvas.width = 400; canvas.height = 480; const g = { cfg: { quality: quality || 'mid' }, cache: {}, images: {} }; canvas.getContext('2d').drawImage(Game.prototype.sprite.call(g, name, f || 0, a, b), 0, 0, 400, 480); }
  window.HanGame = { create: (cv, cfg) => new Game(cv, cfg), poster, drawSprite };
})();
