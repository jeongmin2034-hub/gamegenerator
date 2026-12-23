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
    low: { far: 1, hz: 290, p: (x, y) => { const t = 1 / (1 + 1.6 * Math.max(y, -0.4)); return [480 + x * 500 * t, 290 + 222 * t, 1.22 * t]; } },
    high: { p: (x, y) => { const t = 1 / (1 + 0.45 * Math.max(y, -1)); return [480 + x * 390 * t, 500 - (1 - t) * 1200, 0.84 * t]; } },
    bird: { p: (x, y) => [480 + x * 215, 480 - y * 330, 0.44] },
    quarterL: { p: (x, y) => { const b = y * 2 - 1; return [490 + x * 170 - b * 300, 310 - x * 95 - b * 165, 0.66]; } },
    side: { hz: 345, p: (x, y) => [150 + y * 740, 432 - x * 56, 0.74] }
  };

  const ALIAS = { KeyA: 'ArrowLeft', KeyD: 'ArrowRight', KeyW: 'ArrowUp', KeyS: 'ArrowDown', ShiftLeft: 'KeyX', ShiftRight: 'KeyX' };
  const DYNAMIC = ['back', 'high', 'side', 'shoulder', 'quarter'];
  const TIMES = {
    day: { sky: ['#3FAEF0', '#D8F4FF'], fog: '#D8F4FF', sun: 1, clouds: 'rgba(255,255,255,.92)' },
    dawn: { sky: ['#6FA8DC', '#FFD9C2'], fog: '#FFE3D0', sun: 1, clouds: 'rgba(255,240,235,.9)', tint: 'rgba(255,190,150,.16)' },
    sunset: { sky: ['#3B2A7A', '#FF9A5A'], fog: '#FFB37A', sun: 2, clouds: 'rgba(255,160,130,.6)', tint: 'rgba(255,110,60,.18)' },
    night: { sky: ['#120A3A', '#4B3A9E'], fog: '#5A4BB0', stars: 60, moon: 1, tint: 'rgba(60,60,200,.16)', dark: 1 },
    space: { sky: ['#04020C', '#32195F'], fog: '#3B1F70', stars: 150, nebula: 1, tint: 'rgba(130,80,255,.12)', dark: 1 },
    underwater: { sky: ['#1593C9', '#0A2F66'], fog: '#1178B8', rays: 1, tint: 'rgba(20,130,220,.24)', dark: 1 },
    cave: { sky: ['#0D0A12', '#3A2A3A'], fog: '#2A1E2C', tint: 'rgba(255,130,50,.12)', dark: 1 },
    toxic: { sky: ['#1E3B1A', '#A4D13B'], fog: '#8FBF3A', clouds: 'rgba(60,90,30,.55)', tint: 'rgba(120,255,40,.12)' },
    storm: { sky: ['#1D2733', '#62748A'], fog: '#6F8297', clouds: 'rgba(50,60,75,.8)', tint: 'rgba(40,70,110,.22)', bolt: 1, dark: 1 }
  };
  const GROUNDS = {
    stone: { path: ['#CFC8BC', '#C3BBAE'] }, road: { path: ['#5F6679', '#596073'], line: 1 }, tiles: { path: ['#E9EDF5', '#DDE3EE'] }, wood: { path: ['#C98B55', '#BF8049'], grass: ['#8A5A3C', '#815336'] },
    sand: { path: ['#F2D494', '#EBCB87'], grass: ['#E6BF76', '#DEB56B'] }, snow: { path: ['#EAF3FC', '#DFEBF7'], grass: ['#FFFFFF', '#F3F9FF'] }, ice: { path: ['#A9DDF5', '#9AD3EF'], grass: ['#E6F6FF', '#DAF0FC'], wet: 1 },
    water: { path: ['#3FA9E0', '#389FD6'], grass: ['#2F8CC4', '#2A83BA'], wet: 1 }, lava: { path: ['#5A3038', '#512A32'], grass: ['#FF6A2B', '#F55A1E'], hot: 1 }, metal: { path: ['#7D89A3', '#737F99'], grass: ['#4A536B', '#444D64'], wet: 1 },
    cloud: { path: ['#FFFFFF', '#F2F7FF'], grass: ['#CFE6FF', '#C3DEFB'] }, carpet: { path: ['#C93A4B', '#BE3142'], grass: ['#5A3B4E', '#523547'] }, neon: { path: ['#1A1440', '#160F38'], grass: ['#0E0A2A', '#0B0823'], edge: '#5FE1FF', wet: 1 }, grass: { path: ['#8ED47F', '#83CA74'], grass: ['#6FBF69', '#66B560'] }
  };
  const mix = (a, b, k) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - k) + parseInt(b.slice(i, i + 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const hash = (a, b = 0) => { const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return v - Math.floor(v); };

  const HARD = {
    low: { pace: 0.82, fire: 1.45, foes: -1, boss: 0.7, item: 0.75, gap: 1.7 },
    mid: { pace: 1, fire: 1, foes: 0, boss: 1, item: 1, gap: 1.3 },
    high: { pace: 1.14, fire: 0.76, foes: 1, boss: 1.3, item: 1.15, gap: 1.05 }
  };

  let LINE = INK;
  const STYLES = {
    pixel: { res: 0.25 },
    retro: { res: 0.36, pal: (v) => mix(v, '#2A0E5E', 0.2), bloom: 0.4 },
    neon: { line: '#0A0620', pal: (v) => mix(v, '#07031C', 0.76), edge: '#5FE1FF', bloom: 0.5, glow: 1, dark: 0.66 },
    watercolor: { line: '#6A5670', pal: (v) => mix(v, '#FFF8EE', 0.36), edge: '#FFF8EE', bloom: 0, soft: '#FFFBF2' },
    paper: { line: 'rgba(50,35,60,.38)', pal: (v) => mix(v, '#F4DFC4', 0.16), edge: '#FFFFFF', bloom: 0, soft: 0 },
    comic: { line: '#000000', pal: (v) => punch(v, 1.45), edge: '#000000', bloom: 0, soft: 0 },
    noir: { line: '#000000', edge: '#FFFFFF', bloom: 0.12, gray: 1 },
    clay: { line: 'rgba(70,25,50,.2)', pal: (v) => mix(v, '#FFD9C8', 0.24), bloom: 0.08, soft: 0 },
    doodle: { line: '#2F3E8F', pal: (v) => mix(v, '#FFFDF5', 0.66), edge: '#2F3E8F', bloom: 0, soft: 0, boil: 1 }
  };
  const punch = (v, k) => { const n = [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)), m = (n[0] + n[1] + n[2]) / 3; return '#' + n.map((x) => Math.round(Math.min(255, Math.max(0, m + (x - m) * k))).toString(16).padStart(2, '0')).join(''); };
  const tint = (im, col) => { const t = newCanvas(im.width, im.height), x = t.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, t.width, t.height); return t; };
  const around = (x, im, r, n = 14) => { for (let i = 0; i < n; i++) x.drawImage(im, Math.cos(i / n * TAU) * r, Math.sin(i / n * TAU) * r); };
  const skin = {
    neon(x, im, col) { const t = tint(im, col); x.shadowColor = col; x.shadowBlur = 22; around(x, t, 5, 8); x.shadowBlur = 0; around(x, tint(im, '#FFFFFF'), 2); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-over'; const d = tint(im, '#0B0526'); x.globalAlpha = 0.5; x.drawImage(d, 0, 0); x.globalAlpha = 1; },
    watercolor(x, im) { x.globalAlpha = 0.3; around(x, im, 4, 6); x.globalAlpha = 0.97; x.drawImage(im, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = 'source-atop'; for (let i = 0; i < 16; i++) { const a = hash(i) * 320, b = hash(i, 1) * 384, r = 34 + hash(i, 2) * 70, g = x.createRadialGradient(a, b, r * 0.2, a, b, r); g.addColorStop(0, i % 3 ? 'rgba(255,250,240,.3)' : 'rgba(90,60,130,.2)'); g.addColorStop(0.85, i % 3 ? 'rgba(255,250,240,.16)' : 'rgba(90,60,130,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 320, 384); } },
    paper(x, im) { const w = tint(im, '#FFFFFF'); x.save(); x.shadowColor = 'rgba(40,20,50,.5)'; x.shadowBlur = 9; x.shadowOffsetX = 7; x.shadowOffsetY = 9; around(x, w, 8, 3); x.restore(); around(x, w, 8); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(0, 0, 320, 384); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(0.51, 'rgba(60,30,60,.12)'); g.addColorStop(1, 'rgba(60,30,60,.06)'); x.fillStyle = g; x.fillRect(0, 0, 320, 384); },
    comic(x, im) { around(x, tint(im, '#000000'), 6); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(0,0,0,.42)'; for (let a = 0; a < 44; a++) for (let b = 0; b < 48; b++) { const r = clamp((a * 0.55 + b - 36) / 11, 0, 1) * 3.6; if (r > 0.6) { x.beginPath(); x.arc(a * 8 + (b % 2) * 4, b * 8, r, 0, TAU); x.fill(); } } },
    noir(x, im, col, name) { around(x, tint(im, '#FFFFFF'), 4, 10); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; if (/paper|pencil|coffee|gem/.test(name)) { x.globalCompositeOperation = 'source-over'; const r = tint(im, '#FF2340'); x.globalAlpha = 0.45; x.drawImage(r, 0, 0); x.globalAlpha = 1; return; } const k = newCanvas(320, 384), y = k.getContext('2d'); y.drawImage(im, 0, 0); y.globalCompositeOperation = 'saturation'; y.fillStyle = '#808080'; y.fillRect(0, 0, 320, 384); y.globalCompositeOperation = 'lighter'; y.fillStyle = name.startsWith('student') || col === '#5FE1FF' ? '#6A6A6A' : '#2A2A2A'; y.fillRect(0, 0, 320, 384); y.globalCompositeOperation = 'destination-in'; y.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-over'; x.drawImage(k, 0, 0); x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(40, 0, 300, 120); g.addColorStop(0, 'rgba(255,255,255,.15)'); g.addColorStop(0.5, 'rgba(0,0,0,.05)'); g.addColorStop(0.62, 'rgba(0,0,0,.62)'); g.addColorStop(1, 'rgba(0,0,0,.72)'); x.fillStyle = g; x.fillRect(0, 0, 320, 384); },
    clay(x, im) { x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; const inv = (dx, dy, col, blur) => { const k = newCanvas(320, 384), y = k.getContext('2d'); y.fillStyle = col; y.fillRect(0, 0, 320, 384); y.globalCompositeOperation = 'destination-out'; y.filter = `blur(${blur}px)`; y.drawImage(im, dx, dy); return k; }; x.drawImage(inv(-13, -15, 'rgba(90,20,60,.62)', 9), 0, 0); x.drawImage(inv(8, 10, 'rgba(255,255,255,.5)', 6), 0, 0); x.fillStyle = 'rgba(255,255,255,.1)'; for (let i = 0; i < 60; i++) { x.beginPath(); x.arc(hash(i) * 320, hash(i, 1) * 384, 2 + hash(i, 2) * 5, 0, TAU); x.fill(); } },
    doodle(x, im, col, name, k) { for (let y = 0; y < 384; y += 6) x.drawImage(im, 0, y, 320, 6, Math.sin(y * 0.045 + k * 2.6) * 3.2, y + Math.sin(k * 3) * 1.5, 320, 6.6); x.globalCompositeOperation = 'source-atop'; x.strokeStyle = 'rgba(255,253,245,.55)'; x.lineWidth = 3.4; x.beginPath(); for (let i = -40; i < 72; i++) { const o = hash(i, k) * 7; x.moveTo(i * 10 + o, 384); x.lineTo(i * 10 + 180 + o, 0); } x.stroke(); }
  };
  function pen(c) {
    c.lineWidth = 5; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = LINE;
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
      c.lineWidth = 9; c.strokeStyle = '#FFFFFF'; path('M49 74C50 14 150 14 151 74', null); c.lineWidth = 5; c.strokeStyle = LINE;
      rr(38, 68, 20, 32, 10, '#FF5A5F'); rr(142, 68, 20, 32, 10, '#FF5A5F');
    },
    studentSide(c, f) {
      const { rr, el, path } = pen(c);
      path(f ? 'M88 188l-26 30' : 'M94 188l-4 36', null); c.lineWidth = 27; path(f ? 'M88 190l-20 22M108 190l24 18' : 'M94 190l-2 26M104 190l-14 18', null);
      c.lineWidth = 18; c.strokeStyle = '#39415F'; path(f ? 'M88 190l-20 22M108 190l24 18' : 'M94 190l-2 26M104 190l-14 18', null); c.lineWidth = 5; c.strokeStyle = LINE;
      if (f) { rr(48, 208, 30, 17, 8, '#FFFFFF'); rr(124, 202, 32, 17, 8, '#FFFFFF'); } else { rr(80, 216, 33, 17, 8, '#FFFFFF'); rr(66, 204, 28, 16, 8, '#FFFFFF'); }
      rr(40, 122, 46, 64, 16, '#FFC928'); rr(34, 148, 24, 30, 8, '#F2A900'); rr(70, 116, 62, 80, 24, '#2F55F2');
      el(104, 76, 48, 46, '#FFCBA0');
      path('M58 84C48 32 92 14 116 24c20-2 36 16 34 40-14 0-30-4-40-14-4 14-14 22-24 24 0 14-2 24-10 34-10-4-16-14-18-24z', '#4A3027');
      el(130, 82, 5, 9, INK, 0); el(132, 78, 2, 3, '#FFFFFF', 0); path('M126 104c6 3 10 2 14-3', null); el(118, 98, 7, 4, '#FF9E8A', 0);
      rr(78, 70, 22, 34, 11, '#FF5A5F'); c.lineWidth = 8; c.strokeStyle = '#FFFFFF'; path('M88 68C86 34 100 22 108 21', null); c.lineWidth = 5; c.strokeStyle = LINE;
      rr(96, 134, 56, 22, 11, '#2F55F2'); el(154, 145, 10, 10, '#FFCBA0');
    },
    prof(c, f, boss) {
      const { rr, el, path } = pen(c), k = f ? 5 : -5, suit = boss ? '#7A1F4E' : '#54468A';
      if (boss) path('M56 126C20 160 14 200 8 226c30-4 44 6 60-4 20 10 44 10 64 0 16 10 30 0 60 4-6-26-12-66-48-100z', '#D92B4B');
      rr(72, 192, 24, 34, 8, '#2C2F48'); rr(104, 192, 24, 34, 8, '#2C2F48'); rr(66, 217, 33, 16, 8, INK); rr(101, 217, 33, 16, 8, INK);
      rr(30, 118 + k, 26, 58, 13, suit); el(43, 178 + k, 11, 11, '#FFCBA0'); path(`M40 ${186 + k}l-12 22`, null);
      rr(146, 88 - k, 26, 58, 13, suit); el(159, 84 - k, 12, 12, '#FFCBA0'); c.lineWidth = 13; path(`M152 ${84 - k}l24-34`, null); c.lineWidth = 6; c.strokeStyle = '#FF3B3B'; path(`M152 ${84 - k}l24-34`, null); c.lineWidth = 5; c.strokeStyle = LINE;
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
    gem(c) { const { path } = pen(c); path('M100 96l58 46-58 84-58-84z', '#5FE1FF'); path('M100 96l22 46-22 84-22-84z', '#B8F4FF'); path('M42 142h116', null); },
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

  const MODES = {};
  class Game {
    constructor(canvas, cfg) {
      this.cv = canvas; canvas.width = W; canvas.height = H; this.cx = canvas.getContext('2d');
      this.buf = newCanvas(W, H); this.small = newCanvas(120, 68); this.cache = {}; this.keys = {}; this.images = {};
      this.cfg = { genre: 'shooting', camera: 'back', quality: 'mid', difficulty: 'mid', mode: 'demo', hud: true, at: 5, title: '교수님 피해 도망가는 학생', art: {}, hooks: {}, palette: {}, tune: {}, levels: null, world: {}, play: {}, events: [], data: {}, ...cfg };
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
      const A = { ...this.cfg.art }; if (A.player) { A.boss = A.boss || A.suspect1 || A.enemy || A.extra1 || A.player; A.enemy = A.enemy || A.suspect2 || A.boss; }
      Object.entries(A).forEach(([k, svg]) => { const im = new Image(); im.onload = () => { this.images[k] = im; this.cache = {}; this.tiles = {}; this.strip = null; if (this.draw) this.draw(); }; if (this.look.line && svg.startsWith('<')) svg = svg.replace(/(stroke\s*[=:]\s*['"]?)#1B1D2E/gi, `$1${this.look.line}`); im.src = svg.startsWith('<') ? 'data:image/svg+xml,' + encodeURIComponent(svg) : svg; });
    }
    set(next) {
      const old = this.cfg; this.cfg = { ...old, ...next };
      if (old.quality !== this.cfg.quality || old.style !== this.cfg.style) { this.tex = null; this.vig = null; this.cache = {}; this.strip = null; }
      if (old.genre !== this.cfg.genre || old.at !== this.cfg.at || old.mode !== this.cfg.mode) this.reset(this.cfg.at);
      this.draw();
    }
    destroy() { cancelAnimationFrame(this.raf); this.io.disconnect(); if (this.off) this.off(); }
    rnd(a = 1, b) { this.seed = (this.seed * 16807) % 2147483647; const r = this.seed / 2147483647; return b === undefined ? r * a : a + r * (b - a); }

    get mod() { return MODES[this.cfg.genre]; }
    get auto() { return this.cfg.mode !== 'play'; }
    at(x, y) { return this.mod ? this.mod.p ? this.mod.p(this, x, y) : [x, y, 1] : CAMS[this.view].p(x, y); }
    get view() { const v = this.cfg.camera; return v === 'dynamic' ? DYNAMIC[Math.floor((this.t || 0) / 10) % DYNAMIC.length] : CAMS[v] ? v : 'back'; }
    colors() { const P = { ...PAL[this.cfg.quality] }, T = TIMES[this.world.time], G = GROUNDS[this.world.ground]; if (T) { P.sky = T.sky; P.fog = T.fog; if (T.dark && this.cfg.quality !== 'high') { P.wall = PAL.high.wall; P.roof = PAL.high.roof; P.win = PAL.high.win; P.hill = PAL.high.hill; } else if (!T.dark && this.cfg.quality === 'high') Object.assign(P, { ...PAL.mid, sky: T.sky, fog: T.fog }); } if (G) { P.path = G.path; P.grass = G.grass || P.grass; P.edge = G.edge || P.edge; if (T && T.dark && !G.hot && this.world.ground !== 'neon') { P.path = P.path.map((v) => mix(v, T.sky[1], 0.5)); P.grass = P.grass.map((v) => mix(v, T.sky[1], 0.62)); } } const A = { ...P, ...this.cfg.palette, ...(this.shift || {}) }, S = this.look; if (this.raw || !S.pal && !S.edge) return A; for (const k in A) if (S.pal) A[k] = Array.isArray(A[k]) ? A[k].map(S.pal) : S.pal(A[k]); if (S.edge) A.edge = S.edge; return A; }
    get look() { return STYLES[this.cfg.style] || {}; }
    apply(e) {
      if (e.world && this.cfg.painted) { this.world = { ...this.world, ...e.world }; this.wipe = 0.5; } else if (e.world) { this.world = { ...this.world, ...e.world }; this.shift = { ...this.shift }; const T = TIMES[e.world.time], G = GROUNDS[e.world.ground]; if (T) Object.assign(this.shift, { sky: T.sky, fog: T.fog }); if (G) Object.assign(this.shift, { path: G.path, ...(G.grass ? { grass: G.grass } : {}) }); if (T || G) { const keep = this.cfg.palette; this.cfg.palette = {}; const s = this.shift; this.shift = null; this.raw = 1; const n = this.colors(); this.raw = 0; this.cfg.palette = keep; this.shift = { ...s, sky: n.sky, fog: n.fog, path: n.path, grass: n.grass, ...(T ? { wall: n.wall, roof: n.roof, win: n.win, hill: n.hill } : {}) }; } this.strip = null; this.wipe = 0.5; }
      if (e.play) this.play = { ...this.play, ...e.play };
      if (e.say) { this.pop(0, 0.5, e.say, '#FFD43B', 46); this.shake = Math.max(this.shake, 0.5); this.beep(300, 0.4, 'triangle', 900, 0.08); }
    }
    reset(at = 0) {
      this.world = { time: '', ground: '', weather: 'none', accent: '#FFD43B', ...this.cfg.world }; this.shift = null; this.strip = null;
      this.play = { mode: 'shoot', move: 'lane', weapon: 'bullet', action: 'none', enemyMove: ['sway'], attack: ['aim'], bossAttack: ['spread'], enemies: 1, ...this.cfg.play };
      Object.assign(this, { py: 0.03, vy: 0, z: 0, vz: 0, act: 0, shield: 0, rings: [], gems: [], beam: 0, eventN: 0, wipe: 0, gemT: 0.5, rainT: 0.6, wallT: 0 });
      this.seed = 4242 + Math.round(at * 7);
      Object.assign(this, { t: 0, score: 0, combo: 0, best: 0, comboT: 0, lives: this.tune.lives, boost: 0, safe: 0, cool: 0, shake: 0, stop: 0, flash: 0, scroll: 0, spawnT: 0.4, itemT: 6, over: false, boss: null, bossDone: false, gun: { count: 1, power: 1, rate: 1, size: 1, speed: 1, spread: 0.2, pierce: 0, art: '' }, level: 1, xp: 0, kills: 0, bars: [], foes: [], shots: [], bullets: [], items: [], parts: [], pops: [], px: 0, vx: 0, tx: null });
      this.playing = this.cfg.mode !== 'play'; this.hard = HARD[this.cfg.difficulty] || HARD.mid; this.tap = {}; this.mx = 480; this.my = 270; this.moved = 0; this.mdx = 0;
      if (this.mod) this.mod.init(this);
      if (this.cfg.mode !== 'play') for (let i = 0; i < at * 30; i++) this.step(1 / 30);
    }
    listen() {
      const cv = this.cv, down = (e) => {
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'KeyR', 'KeyM', 'KeyX', 'ShiftLeft', 'ShiftRight', 'KeyA', 'KeyD', 'KeyW', 'KeyS', 'KeyZ', 'KeyC', 'KeyF', 'KeyE', 'KeyQ', 'Enter', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5'].includes(e.code)) e.preventDefault(); else return;
        if (e.code === 'KeyM') this.mute = !this.mute;
        if (!e.repeat && this.playing && !this.over) { this.tap[e.code] = 1; this.tap[ALIAS[e.code] || e.code] = 1; }
        if (e.code === 'KeyR') this.start(); else if (!this.playing || (this.over && e.code === 'Space' && !e.repeat && this.overT > 0.8)) { if (e.code === 'Space') this.start(); }
        this.keys[e.code] = 1; this.keys[ALIAS[e.code] || e.code] = 1; if (!/Space|KeyX|Shift/.test(e.code)) this.tx = null;
      }, up = (e) => { this.keys[e.code] = 0; this.keys[ALIAS[e.code] || e.code] = 0; }, blur = () => { this.keys = {}; };
      const move = (e) => {
        const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; this.mx = clamp(x, 0, W); this.my = clamp(y, 0, H); this.moved = 1; this.mdx += e.movementX || 0; this.locked = document.pointerLockElement === cv; if (this.mod) return; const p = CAMS[this.view].p, a = p(-1, 0.03), b = p(1, 0.03), dx = b[0] - a[0], dy = b[1] - a[1];
        this.tx = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy) * 2 - 1, -1, 1);
      };
      const press = (e) => { cv.focus(); if (e && e.clientX !== undefined) move(e); if (this.mod && this.mod.lock && cv.requestPointerLock) try { const q = cv.requestPointerLock(); if (q && q.catch) q.catch(() => {}); } catch (x) { this.locked = false; } if (!this.playing || (this.over && this.overT > 0.8)) this.start(); else this.tap.mouse = 1; this.keys.mouse = 1; }, rel = () => { this.keys.mouse = 0; };
      cv.tabIndex = 0; cv.style.outline = 'none'; cv.style.touchAction = 'none';
      const ev = { keydown: down, keyup: up, blur, pointermove: move, pointerdown: press, pointerup: rel, pointerleave: rel };
      Object.entries(ev).forEach(([k, f]) => cv.addEventListener(k, f)); this.off = () => Object.entries(ev).forEach(([k, f]) => cv.removeEventListener(k, f));
    }
    start() { this.reset(0); this.playing = true; this.keys = {}; this.run('onStart'); }
    run(name, arg) { const f = this.cfg.hooks[name]; if (f) try { f(this, arg); } catch (e) { this.cfg.hooks[name] = null; console.warn('custom.js', e); } }
    audio() {
      if (this.ac) return this.ac;
      const a = this.ac = new AudioContext(), out = a.createDynamicsCompressor(), m = this.out = a.createGain(), len = a.sampleRate, n = this.noise = a.createBuffer(1, len, len), d = n.getChannelData(0), room = a.createConvolver(), ir = a.createBuffer(2, len * 0.9, len), wet = a.createGain();
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      for (let c = 0; c < 2; c++) { const r = ir.getChannelData(c); for (let i = 0; i < r.length; i++) r[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / r.length, 3.4); }
      out.threshold.value = -14; out.ratio.value = 5; m.gain.value = 0.9; room.buffer = ir; wet.gain.value = 0.16; m.connect(out); m.connect(wet).connect(room).connect(out); out.connect(a.destination); return a;
    }
    tone(type, f, to, d, v, at = 0, cut = 0) {
      const a = this.ac, t = a.currentTime + at, o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.setValueAtTime(Math.max(20, f), t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + d);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      if (cut) { const l = a.createBiquadFilter(); l.type = 'lowpass'; l.frequency.setValueAtTime(cut, t); l.frequency.exponentialRampToValueAtTime(Math.max(120, cut * 0.25), t + d); o.connect(l).connect(g); } else o.connect(g);
      g.connect(this.out); o.start(t); o.stop(t + d + 0.02);
    }
    hiss(kind, f, to, d, v, at = 0, q = 0.8) {
      const a = this.ac, t = a.currentTime + at, s = a.createBufferSource(), l = a.createBiquadFilter(), g = a.createGain(); s.buffer = this.noise; s.loop = true; l.type = kind; l.Q.value = q; l.frequency.setValueAtTime(f, t); l.frequency.exponentialRampToValueAtTime(Math.max(40, to), t + d);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(l).connect(g).connect(this.out); s.start(t, Math.random() * 0.5); s.stop(t + d + 0.02);
    }
    beep(f, d = 0.08, type = 'square', to = f, v = 0.05) {
      if (this.cfg.mode !== 'play' || this.mute) return;
      try {
        const a = this.audio(); if (a.state === 'suspended') a.resume(); const now = a.currentTime, up = to > f, key = type + (up ? 1 : 0) + (f > 500 ? 1 : 0); this.heard = this.heard || {}; if (now - (this.heard[key] || -1) < 0.03) return; this.heard[key] = now;
        const k = Math.min(0.5, v * 3.4), S = this.tone.bind(this), N = this.hiss.bind(this);
        if (f > 3000) N('highpass', 7000, 9000, 0.05, k);
        else if (type === 'sawtooth' && !up && f <= 100) { S('sawtooth', f, to, d * 1.4, k * 0.8, 0, 700); S('sawtooth', f * 1.02, to * 0.98, d * 1.4, k * 0.8, 0, 500); S('sine', 62, 34, d * 1.5, k * 1.3); N('lowpass', 900, 90, d * 1.5, k * 0.9); }
        else if (type === 'sawtooth' && !up) { const big = d >= 0.3; S('sine', Math.min(190, f * 0.8), 38, big ? 0.5 : 0.17, k * 1.7); N('lowpass', big ? 2600 : 3800, big ? 110 : 420, big ? 0.6 : 0.13, k * 1.4); N('bandpass', 2300, 900, 0.045, k * 1.1, 0, 1.3); if (big) N('lowpass', 500, 60, 0.95, k * 0.8, 0.05); }
        else if (type === 'sawtooth') { N('bandpass', 380, 4200, d * 1.2, k * 1.1, 0, 1.5); S('sawtooth', f, to, d, k * 0.45, 0, 2600); S('sine', 120, 42, 0.4, k * 1.3, d * 0.75); }
        else if (type === 'square' && !up && f >= 500) { S('sawtooth', f * 2.1, Math.max(90, to * 0.7), Math.max(0.1, d * 1.6), k * 0.75, 0, 5200); S('sine', 170, 55, 0.08, k * 1.2); N('highpass', 2600, 1300, 0.035, k * 0.8); }
        else if (type === 'square' && !up) { S('sine', f, to * 0.6, 0.16, k * 1.2); N('lowpass', 1800, 300, 0.11, k); }
        else if (up && d >= 0.25) { [1, 1.26, 1.498, 2, 2.52].forEach((r, i) => { S('triangle', f * r * 1.2, f * r * 1.2, 0.34, k * 0.55, i * 0.055); S('sine', f * r * 4.8, f * r * 4.8, 0.2, k * 0.12, i * 0.055); }); N('highpass', 5000, 9000, 0.4, k * 0.14, 0.1); }
        else if (up && f <= 400) { S('sine', f, to, d * 1.2, k * 1.1); N('bandpass', 700, 2600, d, k * 0.4, 0, 1); }
        else if (up) { S('sine', f * 1.5, f * 1.5, 0.09, k * 0.75); S('sine', f * 2, f * 2, 0.24, k * 0.75, 0.055); S('sine', f * 5.02, f * 5.02, 0.1, k * 0.14, 0.055); }
        else if (to < f * 0.6 && d >= 0.3) [1, 0.84, 0.63].forEach((r, i) => S('triangle', f * r, f * r * 0.97, 0.4, k * 0.8, i * 0.13));
        else { S(type === 'square' ? 'triangle' : type, f, to, Math.max(0.09, d * 1.3), k * 0.8, 0, 3200); S('sine', f * 2, to * 2, Math.max(0.06, d * 0.7), k * 0.22); }
      } catch (e) { this.mute = true; }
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
    burst(x, y, n, cols, pow = 1) { const [sx, sy, s] = this.at(x, y); for (let i = 0; i < n; i++) { const a = this.rnd(TAU), v = this.rnd(60, 330) * pow; this.parts.push({ x: sx, y: sy - 50 * s, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90, r: this.rnd(3, 9) * (0.6 + s * 0.6), l: this.rnd(0.35, 0.8), m: 0.8, c: cols[i % cols.length], sq: i % 3 === 0, a }); } }
    pop(x, y, text, c = '#FFFFFF', size = 26) { const [sx, sy, s] = this.at(x, y); this.pops.push({ x: clamp(sx, 110, 850), y: sy - 110 * s - 14, text, c, size, l: 0.9 }); }
    add(n, x, y, label) { this.combo++; this.comboT = 2.4; this.best = Math.max(this.best, this.combo); const g = Math.round(n * (1 + Math.min(this.combo, 20) * 0.1)); this.score += g; this.pop(x, y, (label ? label + ' ' : '') + '+' + g, this.combo > 9 ? '#FFD43B' : '#FFFFFF', 24 + Math.min(this.combo, 14)); }
    hurt(x, y) {
      if (this.safe > 0) return; this.safe = 1.4; this.combo = 0; this.shake = 1; this.flash = 0.35; this.stop = 0.09; this.lives--; this.burst(x, y, 24, ['#FF4B4B', '#FFFFFF', '#FFD43B'], 1.2); this.pop(x, y, this.words.hurt, '#FF6B6B', 40); this.beep(190, 0.3, 'sawtooth', 50, 0.09); this.run('onHit');
      if (this.lives <= 0) { if (this.cfg.mode === 'play') { this.finish(); if (document.exitPointerLock && this.locked) document.exitPointerLock(); } else this.lives = this.tune.lives; }
    }
    finish() { this.over = true; this.overT = 0; this.beep(520, 0.5, 'triangle', 130, 0.09); }

    step(dt) {
      this.hard = HARD[this.cfg.difficulty] || HARD.mid;
      if (this.over) { this.overT += dt; this.fx(dt); return; }
      if (this.stop > 0) { this.stop -= dt; return; }
      if (this.mod) {
        this.t += dt; this.boost -= dt; this.safe -= dt; this.cool -= dt; this.comboT -= dt; if (this.comboT <= 0) this.combo = 0;
        while (this.eventN < this.cfg.events.length && this.t >= this.cfg.events[this.eventN].at) { const e = this.cfg.events[this.eventN++]; this.apply({ ...e, say: '' }); if (e.say) { this.pops.push({ x: 480, y: 210, text: e.say, c: '#FFD43B', size: 46, l: 1.4 }); this.beep(300, 0.4, 'triangle', 900, 0.08); } }
        this.mod.step(this, dt); this.tap = {}; this.moved = 0; if (!this.over && !this.mod.untimed && this.t >= this.tune.time) { if (this.auto) this.reset(0); else { if (this.mod.lose) this.lives = 0; this.finish(); } }
        this.run('onUpdate', dt); this.fx(dt); return;
      }
      this.t += dt; const race = this.cfg.genre === 'racing', side = this.view === 'side', K = this.keys;
      const pace = (1 + this.t / 70) * this.tune.speed * this.hard.pace, fast = this.boost > 0 ? 1.7 : 1, run = (race ? 1.05 : 0.55) * pace * fast;
      this.scroll += dt * run; this.boost -= dt; this.safe -= dt; this.cool -= dt; this.comboT -= dt; if (this.comboT <= 0) this.combo = 0;
      let dir = 0;
      const free = this.play.move === 'free' && !race, lr = (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0), ud = (K.ArrowUp ? 1 : 0) - (K.ArrowDown ? 1 : 0), v0 = this.view;
      if (this.lastView && this.lastView !== v0) this.wipe = 0.35; this.lastView = v0;
      if (this.cfg.mode === 'play') { dir = side ? (free ? ud : ud + lr) : (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0); if (!dir && this.tx !== null) dir = clamp((this.tx - this.px) * 7, -1, 1); }
      else {
        const bad = this.shots.concat(race ? this.foes : []).filter((s) => s.y < 0.5 && s.y > 0 && Math.abs(s.x - this.px) < 0.34).sort((a, b) => a.y - b.y)[0], good = this.items[0] || (race ? null : this.foes[0] || this.boss);
        if (bad) dir = this.px > 0.72 ? -1 : this.px < -0.72 ? 1 : bad.x > this.px ? -1 : 1; else if (good) dir = clamp((good.x - this.px) * 4, -1, 1); else dir = clamp(-this.px * 2, -1, 1);
      }
      this.vx = lerp(this.vx, clamp(dir, -1, 1) * (1.55 * (this.boost > 0 ? 1.25 : 1)), Math.min(1, dt * 11)); this.px = clamp(this.px + this.vx * dt, -1, 1);
      if (free) { const go = this.cfg.mode === 'play' ? (side ? lr : ud) : Math.sin(this.t * 1.3) * 0.6; this.vy = lerp(this.vy, go * 0.85, Math.min(1, dt * 11)); this.py = clamp(this.py + this.vy * dt, 0.03, 0.55); }
      this.moves(dt, K);
      while (this.eventN < this.cfg.events.length && this.t >= this.cfg.events[this.eventN].at) this.apply(this.cfg.events[this.eventN++]);
      if (race) this.race(dt, run, pace); else this.shoot(dt, pace);
      this.itemT -= dt; if (this.itemT <= 0) { this.itemT = this.rnd(8, 11) * this.hard.item; this.items.push({ x: this.rnd(-0.8, 0.8), y: 1.3 }); }
      this.items = this.items.filter((i) => { i.y -= dt * 0.5; if (Math.abs(i.y - this.py) < 0.07 && Math.abs(i.x - this.px) < 0.24) { this.boost = 4; this.burst(i.x, i.y, 22, ['#FFD43B', '#FFFFFF', '#FF9F43']); this.pop(this.px, 0.05, this.words.power, '#FFD43B', 38); this.beep(420, 0.28, 'triangle', 1250, 0.09); this.run('onItem', i); return false; } return i.y > -0.12; });
      if (this.boost > 0 || race) { const [sx, sy, s] = CAMS[this.view].p(this.px, 0); if (this.rnd() < 0.7) this.parts.push({ x: sx + this.rnd(-26, 26) * s, y: sy - 8, vx: this.rnd(-30, 30), vy: this.rnd(10, 60), r: this.rnd(4, 9) * s, l: 0.35, m: 0.35, c: this.boost > 0 ? '#FFD43B' : '#FFFFFF', a: 0 }); }
      this.run('onUpdate', dt); this.fx(dt);
      if (this.t >= this.tune.time) { if (this.cfg.mode === 'play') this.finish(); else this.reset(this.cfg.at); }
    }
    moves(dt, K) {
      this.act -= dt; this.shield -= dt; const a = this.play.action; if (a === 'none' && !this.z) return;
      const want = this.cfg.mode === 'play' ? K.KeyX : this.shots.some((s) => Math.abs(s.x - this.px) < 0.2 && s.y - this.py < 0.14 && s.y > this.py);
      if (want && this.act <= 0) {
        if (a === 'jump' && this.z <= 0) { this.vz = 3.1; this.act = 0.15; this.ring(this.px, this.py, '#FFFFFF', 0.7); this.beep(320, 0.16, 'triangle', 760, 0.06); }
        if (a === 'dash') { this.act = 0.9; this.safe = Math.max(this.safe, 0.32); const d = Math.sign(this.vx) || 1; for (let i = 0; i < 5; i++) this.burst(this.px + d * i * 0.1, this.py, 3, [this.world.accent, '#FFFFFF'], 0.4); this.px = clamp(this.px + d * 0.55, -1, 1); this.beep(700, 0.12, 'sawtooth', 200, 0.05); }
        if (a === 'shield') { this.act = 3; this.shield = 1; this.ring(this.px, this.py, '#5FE1FF', 1.4); this.beep(260, 0.3, 'sine', 620, 0.08); }
      }
      if (this.z > 0 || this.vz > 0) { this.z += this.vz * dt; this.vz -= 8.4 * dt; if (this.z <= 0) { this.z = 0; this.vz = 0; this.burst(this.px, this.py, 6, ['#FFFFFF'], 0.35); } }
    }
    pick(v) { const L = Array.isArray(v) && v.length ? v : [v]; return L[Math.floor(this.rnd(L.length)) % L.length]; }
    ring(x, y, c = '#FFFFFF', size = 1) { const [sx, sy, s] = CAMS[this.view].p(x, y); this.rings.push({ x: sx, y: sy - 40 * s, r: 150 * size * (0.4 + s), l: 0.45, c }); }
    shot(e, vx, v = 1, o = {}) { this.shots.push({ x: e.x, y: e.y - 0.05, vx, v: 0.5 * v * this.pace, r: this.rnd(TAU), hot: e.boss, ...o }); }
    attack(e, kind) {
      const to = (this.px - e.x) * 0.55;
      if (kind === 'wall') { if (this.t < (this.wallT || 0)) kind = 'aim'; else this.wallT = this.t + 2.6; }
      if (kind === 'spread') [-0.42, 0, 0.42].forEach((o) => this.shot(e, to + o * 0.55));
      else if (kind === 'spiral') { e.turn = (e.turn || 0) + 0.9; [0, 1, 2].forEach((i) => this.shot(e, Math.sin(e.turn + i * 2.1) * 0.75, 0.85)); }
      else if (kind === 'wall') { const gap = Math.floor(this.rnd(5)); [-0.8, -0.4, 0, 0.4, 0.8].forEach((x, i) => { if (i !== gap && i !== gap + 1) this.shot({ ...e, x }, 0, 0.8); }); }
      else if (kind === 'rain') for (let i = 0; i < 3; i++) this.shot({ ...e, x: this.rnd(-0.95, 0.95), y: 1.5 + this.rnd(0.5) }, 0, 1.15);
      else if (kind === 'bounce') this.shot(e, this.rnd() < 0.5 ? -1.1 : 1.1, 0.75, { bounce: 1 });
      else if (kind === 'fast') this.shot(e, (this.px - e.x) * 1.1, 1.8);
      else this.shot(e, to);
    }
    wander(e, dt) {
      const m = e.mv || 'sway';
      if (m === 'zigzag') { e.dir = e.dir || (this.rnd() < 0.5 ? -1 : 1); e.x += e.dir * dt * 1.05; if (Math.abs(e.x) > 0.92) e.dir = -Math.sign(e.x); }
      else if (m === 'circle') { e.x += Math.cos(e.ph * 2.2) * dt * 0.95; e.y += Math.sin(e.ph * 2.2) * dt * 0.5; }
      else if (m === 'charge') { e.rush = (e.rush === undefined ? this.rnd(1.5, 3.5) : e.rush) - dt; if (e.rush < 0) { e.y -= dt * 2.6; e.x += clamp(this.px - e.x, -1, 1) * dt * 0.7; if (e.y < this.py - 0.12) { e.y = 1.7; e.rush = this.rnd(2, 4); } else if (Math.abs(e.y - this.py) < 0.07 && Math.abs(e.x - this.px) < 0.2 && this.z < 0.25) this.hurt(e.x, e.y); } else e.x += Math.sin(e.ph * 1.4) * dt * 0.4; }
      else if (m === 'teleport') { e.tp = (e.tp || 2) - dt; if (e.tp < 0) { e.tp = 2.2; this.burst(e.x, e.y, 12, ['#B79BFF', '#FFFFFF'], 0.7); e.x = this.rnd(-0.9, 0.9); this.ring(e.x, e.y, '#B79BFF', 0.7); } }
      else if (m !== 'hover') e.x += Math.sin(e.ph * (e.boss ? 1.1 : 1.6)) * dt * 0.55;
      e.x = clamp(e.x, -0.95, 0.95);
    }
    fire(dt) {
      const u = this.gun, w = this.play.weapon, n = clamp(Math.round(u.count) + (this.boost > 0 ? 2 : 0), 1, 11), slow = { homing: 1.9, boomerang: 2.6, bomb: 3.4, wave: 1.5 }[w] || 1;
      if (w === 'laser') {
        this.beam = 0.09; if (this.cool > 0) return; this.cool = 0.09 / clamp(u.rate, 0.2, 5); const r = 0.09 * u.size * (1 + (n - 1) * 0.35);
        this.shots = this.shots.filter((s) => { if (Math.abs(s.x - this.px) < r + 0.04 && s.y > this.py && this.rnd() < 0.4) { this.burst(s.x, s.y, 6, ['#FFFFFF', this.world.accent], 0.7); this.add(10, s.x, s.y); return false; } return true; });
        (this.boss ? [this.boss] : this.foes.slice()).forEach((e) => { if (Math.abs(e.x - this.px) < r + (e.boss ? 0.25 : 0.12)) { e.hp -= 0.5 * u.power; e.hit = 0.08; this.burst(e.x, e.y, 2, [this.world.accent], 0.6); if (e.hp <= 0) this.kill(e); } });
        this.beep(180, 0.06, 'sawtooth', 160, 0.018); return;
      }
      if (this.cool > 0) return; this.cool = (this.boost > 0 ? 0.1 : 0.17) * slow / clamp(u.rate, 0.2, 5);
      for (let i = 0; i < n; i++) this.bullets.push({ x: this.px, y: this.py + 0.07, vx: (i - (n - 1) / 2) * u.spread, pw: u.power * ({ homing: 1.6, boomerang: 1.5, bomb: 3, wave: 1.3 }[w] || 1), sz: clamp(u.size * ({ bomb: 1.5, boomerang: 1.4 }[w] || 1), 0.4, 4), sp: u.speed * ({ homing: 0.75, bomb: 0.7, boomerang: 0.9 }[w] || 1), pierce: w === 'boomerang' ? 99 : u.pierce + (w === 'wave' ? 2 : 0), art: u.art, k: w, age: i });
      this.muzzle = 0.06; this.run('onFire'); this.beep(w === 'bomb' ? 240 : 880, 0.05, 'square', w === 'bomb' ? 90 : 430, 0.022);
    }
    blast(b) { this.ring(b.x, b.y, '#FF9F43', 1.5); this.burst(b.x, b.y, 26, ['#FF9F43', '#FFD43B', '#FFFFFF'], 1.2); this.shake = Math.max(this.shake, 0.4); this.beep(150, 0.2, 'sawtooth', 50, 0.06); this.shots = this.shots.filter((s) => Math.hypot(s.x - b.x, s.y - b.y) > 0.38 || (this.add(10, s.x, s.y), false)); (this.boss ? [this.boss] : this.foes.slice()).forEach((e) => { if (Math.hypot(e.x - b.x, e.y - b.y) < 0.42) { e.hp -= b.pw; e.hit = 0.12; if (e.hp <= 0) this.kill(e); } }); }
    calm(dt, pace) {
      const collect = this.play.mode === 'collect'; this.score += dt * 45 * pace; this.rainT -= dt;
      if (this.rainT <= 0 && !this.boss) { this.rainT = (collect ? 0.85 : 0.58) * this.hard.fire / pace / clamp(this.play.enemies, 0.4, 2.5); this.shot({ x: this.rnd() < 0.3 ? this.px : this.rnd(-0.95, 0.95), y: 1.6 }, this.rnd(-0.12, 0.12), this.rnd(0.9, 1.5)); }
      if (collect) { this.gemT -= dt; if (this.gemT <= 0) { this.gemT = 0.5; if (!this.trail || this.rnd() < 0.25) this.trail = this.rnd(-0.85, 0.85); this.trail = clamp(this.trail + this.rnd(-0.22, 0.22), -0.9, 0.9); this.gems.push({ x: this.trail, y: 1.5 }); } }
      if (this.boss) { this.boss.hp -= dt * this.boss.max / 20; if (this.boss.hp <= 0) this.kill(this.boss); }
    }
    shoot(dt, pace) {
      this.pace = pace; const armed = this.play.mode === 'shoot'; if (!armed) this.calm(dt, pace);
      this.gems = this.gems.filter((g) => { g.y -= dt * 0.55 * pace; if (Math.abs(g.y - this.py) < 0.07 && Math.abs(g.x - this.px) < 0.22) { this.add(30, g.x, g.y); this.gain(0.5); this.burst(g.x, g.y, 9, [this.world.accent, '#FFFFFF'], 0.6); this.beep(700 + this.combo * 25, 0.08, 'triangle', 1200, 0.05); return false; } return g.y > -0.12; });
      const want = armed ? Math.max(1, Math.round(((this.t < 12 ? 2 : 3) + this.hard.foes) * clamp(this.play.enemies, 0.4, 2.5))) : 0, looks = ['', 'enemy2', 'enemy3'].filter((k) => !k || this.cfg.art[k]); this.spawnT -= dt;
      if (!this.boss && this.foes.length < want && this.spawnT <= 0) { this.spawnT = 0.8; this.foes.push({ x: this.rnd(-0.9, 0.9), y: 1.7, to: this.rnd(0.72, 1.05), hp: 4, ph: this.rnd(TAU), f: this.rnd(0.6, 1.5), hit: 0, mv: this.pick(this.play.enemyMove), art: this.pick(looks) }); }
      if (this.t > this.tune.time * 0.57 && !this.bossDone && !this.boss) { this.foes = []; this.boss = { x: 0, y: 2, to: 0.9, hp: Math.round(this.tune.bossHp * this.hard.boss), max: Math.round(this.tune.bossHp * this.hard.boss), ph: 0, f: 1.2, hit: 0, boss: 1 }; if (this.cfg.levels) this.boss.hp = this.boss.max = Math.round(this.boss.max * (1 + (this.level - 1) * 0.35)); this.shake = 0.7; this.pop(0, 0.7, this.words.bossIn, '#FF6B6B', 48); this.beep(90, 0.7, 'sawtooth', 45, 0.1); }
      const all = this.boss ? [this.boss] : this.foes;
      all.forEach((e) => {
        if (!(e.rush < 0)) e.y = lerp(e.y, e.to, dt * 2); e.ph += dt; e.hit -= dt; this.wander(e, dt); e.f -= dt;
        if (e.f <= 0 && e.y < 1.3) { e.f = (e.boss ? 0.95 : 1.9) * this.hard.fire / pace; this.attack(e, this.pick(e.boss ? this.play.bossAttack : this.play.attack)); }
      });
      const fire = this.cfg.mode === 'play' ? this.keys.Space || this.keys.mouse : true; this.beam -= dt; this.muzzle = (this.muzzle || 0) - dt;
      if (fire && armed) this.fire(dt);
      this.bullets = this.bullets.filter((b) => {
        const w = ((b.sz || 1) - 1) * 0.06; b.age = (b.age || 0) + dt;
        if (b.k === 'homing') { const q = all.slice().sort((m, n) => Math.abs(m.x - b.x) - Math.abs(n.x - b.x))[0]; if (q) b.vx = lerp(b.vx, clamp((q.x - b.x) * 5, -2, 2), dt * 7); }
        if (b.k === 'boomerang' && b.y > 1.15 && !b.back) { b.back = 1; b.hits = []; }
        if (b.back) { b.y -= dt * 1.7; b.x += clamp(this.px - b.x, -1, 1) * dt * 2.4; if (b.y < this.py) return false; } else { b.y += dt * 1.9 * (b.sp || 1); b.x += (b.vx + (b.k === 'wave' ? Math.cos(b.age * 14) * 1.5 : 0)) * dt * 1.6; }
        if (b.k === 'bomb' && b.y > 0.95) { this.blast(b); return false; } if (b.y > 1.5) return false;
        const s = this.shots.find((q) => Math.abs(q.x - b.x) < 0.15 + w && Math.abs(q.y - b.y) < 0.07); if (s) { this.shots.splice(this.shots.indexOf(s), 1); this.burst(s.x, s.y, 12, ['#FFFFFF', '#FFFFFF', '#FF5A5F']); this.add(10, s.x, s.y); this.beep(620, 0.07, 'triangle', 980, 0.05); if (b.k === 'bomb') { this.blast(b); return false; } return b.pierce > 0 && b.pierce-- > 0; }
        const e = all.find((q) => Math.abs(q.x - b.x) < (q.boss ? 0.3 : 0.18) + w && Math.abs(q.y - b.y) < 0.08 && !(b.hits && b.hits.includes(q)));
        if (e && b.k === 'bomb') { this.blast(b); return false; }
        if (e) { e.hp -= b.pw || 1; e.hit = 0.1; this.burst(b.x, b.y, 4, ['#FFD43B', '#FFFFFF'], 0.6); if (e.hp <= 0) this.kill(e); (b.hits = b.hits || []).push(e); return b.pierce > 0 && b.pierce-- > 0; } return true;
      });
      this.shots = this.shots.filter((s) => {
        s.y -= dt * s.v; s.x += s.vx * dt; s.r += dt * 5; if (s.bounce && Math.abs(s.x) > 0.95) { s.vx = -Math.sign(s.x) * Math.abs(s.vx); s.x = clamp(s.x, -0.95, 0.95); } const d = Math.abs(s.x - this.px);
        if (s.y < this.py + 0.03 && s.y > this.py - 0.06 && d < 0.15) { if (this.shield > 0) { this.burst(s.x, s.y, 12, ['#5FE1FF', '#FFFFFF']); this.add(25, s.x, s.y, '막기'); return false; } if (this.z > 0.25) { if (!s.near) { s.near = 1; this.add(25, this.px, this.py, '점프'); } } else { this.hurt(s.x, s.y); return false; } }
        if (s.y < this.py - 0.03 && !s.near && d < 0.3 && this.safe <= 0) { s.near = 1; this.add(20, this.px, 0.05, '아슬아슬'); } return s.y > -0.15;
      });
    }
    gain(n) {
      const L = this.cfg.levels; if (!L) return; this.xp += n;
      while (this.xp >= this.need()) {
        this.xp -= this.need(); const r = L.rewards[(this.level - 1) % L.rewards.length]; this.level++;
        Object.entries(r.gun || {}).forEach(([k, v]) => { this.gun[k] = k === 'art' ? v : this.gun[k] + v; });
        this.pop(this.px, 0.05, `레벨 ${this.level}! ${r.text || ''}`, '#5FE1FF', 40); this.burst(this.px, 0.05, 40, ['#5FE1FF', '#FFFFFF', '#FFD43B'], 1.3); this.shake = 0.4; this.beep(440, 0.35, 'triangle', 1400, 0.09); this.run('onLevel', this.level);
      }
    }
    need() { const L = this.cfg.levels; return Math.max(1, Math.round(L.need * Math.pow(L.grow, this.level - 1))); }
    kill(e) {
      this.ring(e.x, e.y, e.boss ? '#FFD43B' : '#FFFFFF', e.boss ? 3 : 1);
      this.kills++;
      const b = e.boss; this.burst(e.x, e.y, b ? 80 : 26, ['#FFD43B', '#FF5A5F', '#FFFFFF', '#5FD0FF'], b ? 1.9 : 1.1); this.shake = b ? 1.3 : 0.45; this.stop = b ? 0.22 : 0.05; this.add(b ? 1500 : 100, e.x, e.y, b ? this.words.bossDown : ''); this.beep(b ? 240 : 330, b ? 0.6 : 0.16, 'sawtooth', 70, 0.08);
      this.gain(b ? 5 : 1); this.run('onKill', e);
      if (b) { this.boss = null; this.bossDone = true; this.shots = []; this.spawnT = 2; } else this.foes = this.foes.filter((f) => f !== e);
    }
    race(dt, run, pace) {
      this.score += dt * 60 * (this.boost > 0 ? 2 : 1); this.spawnT -= dt; const lanes = [-0.72, 0, 0.72];
      if (this.spawnT <= 0) { this.spawnT = this.rnd(0.55, 0.95) * this.hard.gap / pace; const free = Math.floor(this.rnd(3)); lanes.forEach((x, i) => { if (i !== free && this.rnd() < 0.55) this.foes.push({ x, y: 1.9 + this.rnd(0.2), c: Math.floor(this.rnd(4)) }); }); }
      this.foes = this.foes.filter((e) => {
        e.y -= dt * run * 0.62; const d = Math.abs(e.x - this.px);
        if (e.y < 0.09 && e.y > -0.05 && d < 0.32 && this.z < 0.3) { if (this.boost > 0) { this.burst(e.x, e.y, 26, ['#FFD43B', '#FF9F43', '#FFFFFF'], 1.3); this.shake = 0.6; this.add(150, e.x, e.y, '돌파'); return false; } this.hurt(e.x, e.y); return false; }
        if (e.y < 0 && !e.near && d < 0.5) { e.near = 1; this.add(40, this.px, 0.05, '아슬아슬'); } return e.y > -0.35;
      });
    }
    fx(dt) {
      this.rings = this.rings.filter((q) => (q.l -= dt) > 0).slice(-14); this.wipe = Math.max(0, this.wipe - dt);
      this.shake = Math.max(0, this.shake - dt * 2.6); this.flash = Math.max(0, this.flash - dt);
      this.parts = this.parts.filter((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt; p.a += dt * 6; return (p.l -= dt) > 0; }).slice(-260);
      this.pops = this.pops.filter((p) => { p.y -= dt * 46; return (p.l -= dt) > 0; }).slice(-9);
    }

    gray(c) { if (!this.look.gray) return; c.save(); c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; c.fillRect(-60, -60, W + 120, H + 120); c.restore(); }
    bare(name) { return !!this.cfg.painted && !this.images[name === 'tree' ? 'propA' : 'propB']; }
    spr(c, name, x, y, h, o = {}) {
      if ((name === 'tree' || name === 'lamp') && this.bare(name)) return;
      const w = h / 1.2, im = this.sprite(name, o.f || 0, o.a, o.b); if (o.shadow !== 0) { c.fillStyle = this.cfg.quality === 'high' ? 'rgba(10,4,40,.42)' : 'rgba(40,30,80,.24)'; c.beginPath(); c.ellipse(x, o.floor || y, w * 0.34, w * 0.09, 0, 0, TAU); c.fill(); }
      c.save(); c.translate(x, y); if (o.rot) { c.translate(0, -h * 0.4); c.rotate(o.rot); c.translate(0, h * 0.4); } const q = o.squash || 0; c.scale((o.flip ? -1 : 1) * (1 + q) * (o.sx === undefined ? 1 : o.sx), 1 - q); if (o.alpha !== undefined) c.globalAlpha = o.alpha;
      c.drawImage(im, -w / 2, -h * 0.98, w, h); if (o.hit) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.75; c.drawImage(im, -w / 2, -h * 0.98, w, h); c.drawImage(im, -w / 2, -h * 0.98, w, h); } c.restore();
    }
    bar(x, y, w, v, col, label) { const c = this.cx; c.fillStyle = INK; c.beginPath(); c.roundRect(x, y, w, 22, 11); c.fill(); c.fillStyle = col; c.beginPath(); c.roundRect(x + 4, y + 4, Math.max(14, (w - 8) * clamp(v || 0, 0, 1)), 14, 7); c.fill(); if (label) this.text(label, x + w / 2, y + 11, 18, '#FFFFFF', 'center'); }
    note(s, x, y, w, size, col = INK, max = 4, al = 'center', whole = s) {
      const c = this.cx, F = (z) => `600 ${z}px 'IBM Plex Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif`, wrap = (t) => { const out = ['']; for (const word of String(t).split(' ')) { const line = out[out.length - 1], next = line ? line + ' ' + word : word; if (line && c.measureText(next).width > w) out.push(word); else out[out.length - 1] = next; } return out; };
      c.save(); let z = size; c.font = F(z); while (z > 11 && (wrap(whole).length > max || (max === 1 && c.measureText(whole).width > w))) c.font = F(--z); c.fillStyle = col; c.textAlign = al; c.textBaseline = 'middle'; const L = wrap(whole); let left = String(s).length; L.slice(0, max + 1).forEach((t, i) => { if (left > 0) c.fillText(t.slice(0, left), x, y + i * z * 1.42); left -= t.length + 1; }); c.restore();
    }
    kitCanvas(w, h) { return newCanvas(w, h); }
    sprite(name, f = 0, a, b) {
      const q = this.cfg.quality, S = this.look, k = S.boil ? Math.floor((this.clock || 0) * 6 + name.length) % 3 : 0, key = name + f + a + b + k; if (this.cache[key]) return this.cache[key];
      const s = 1.6, c = newCanvas(200 * s, 240 * s), x = c.getContext('2d'); x.scale(s, s);
      const me = name.startsWith('student') || (name.startsWith('car') && a === '#2F55F2');
      const custom = (name === 'prof' && b && this.images[b]) || this.images[me ? 'player' : name === 'prof' ? (a ? 'boss' : 'enemy') : name.startsWith('car') ? 'enemy' : name === 'pencil' && a && this.images[a] ? a : { paper: 'threat', pencil: 'bullet', coffee: 'item', gem: 'gem', tree: 'propA', lamp: 'propB' }[name] || name];
      if (custom) x.drawImage(custom, 0, 0, 200, 240); else { LINE = S.line || INK; (ART[name] || ART.gem)(x, f, a, b); LINE = INK; }
      if (skin[this.cfg.style]) { const out = newCanvas(320, 384), y = out.getContext('2d'); skin[this.cfg.style](y, c, me ? '#5FE1FF' : /tree|lamp/.test(name) ? '#9B6BFF' : /pencil|coffee|gem/.test(name) ? '#FFE14D' : '#FF4FC3', name, k); return (this.cache[key] = out); }
      if (this.painted && custom) {
        const A = this.cfg.ambient || '#FFFFFF', g = x.createLinearGradient(0, 0, 0, 240); x.globalCompositeOperation = 'source-atop'; g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(30,15,45,.2)'); x.fillStyle = A; x.globalAlpha = 0.13; x.fillRect(0, 0, 200, 240); x.globalAlpha = 1; x.fillStyle = g; x.fillRect(0, 0, 200, 240); return (this.cache[key] = c);
      }
      if (q !== 'low') {
        x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(20, 0, 190, 240);
        if (q === 'high') { g.addColorStop(0, 'rgba(95,225,255,.42)'); g.addColorStop(0.35, 'rgba(60,20,120,.12)'); g.addColorStop(1, 'rgba(255,60,150,.4)'); } else { g.addColorStop(0, 'rgba(255,255,255,.26)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,20,90,.3)'); }
        x.fillStyle = g; x.fillRect(0, 0, 200, 240);
      }
      return (this.cache[key] = c);
    }
    paint(c, t) {
      const s = this.cfg.style; if ((!skin[s] && s !== 'retro') || (this.painted && !['comic', 'neon', 'retro', 'doodle'].includes(s))) return;
      if (!this.tex) {
        const T = this.tex = newCanvas(W, H), x = T.getContext('2d'); x.fillStyle = '#FFFFFF'; x.fillRect(0, 0, W, H);
        const grain = (n, a, r, dark) => { for (let i = 0; i < n; i++) { x.fillStyle = `rgba(${dark},${hash(i, 2) * a})`; x.fillRect(hash(i) * W, hash(i, 1) * H, r + hash(i, 3) * r * 2, r); } };
        if (s === 'watercolor') { for (let i = 0; i < 34; i++) { const a = hash(i, 4) * W, b = hash(i, 5) * H, r = 60 + hash(i, 6) * 170, g = x.createRadialGradient(a, b, r * 0.5, a, b, r), col = ['120,150,220', '230,150,170', '240,200,130', '130,190,170'][i % 4]; g.addColorStop(0, `rgba(${col},.05)`); g.addColorStop(0.92, `rgba(${col},.2)`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(0, 0, W, H); } grain(9000, 0.1, 1.2, '110,90,80'); }
        if (s === 'paper') { grain(16000, 0.13, 1.3, '90,60,40'); x.strokeStyle = 'rgba(120,90,70,.12)'; x.lineWidth = 1; for (let i = 0; i < 260; i++) { const a = hash(i, 7) * W, b = hash(i, 8) * H; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + 12, b + hash(i, 9) * 14 - 7, a + 26, b + hash(i, 10) * 16 - 8); x.stroke(); } }
        if (s === 'comic') { x.fillStyle = 'rgba(30,20,90,.2)'; for (let a = 0; a < 122; a++) for (let b = 0; b < 70; b++) { const r = 0.7 + 2.5 * Math.abs(Math.hypot(a - 60, (b - 34) * 1.6) / 82); x.beginPath(); x.arc(a * 8 + (b % 2) * 4, b * 8, r, 0, TAU); x.fill(); } x.strokeStyle = '#000000'; x.lineWidth = 16; x.strokeRect(0, 0, W, H); }
        if (s === 'noir') { grain(14000, 0.32, 1.4, '0,0,0'); for (let i = 0; i < 9; i++) { x.fillStyle = 'rgba(0,0,0,.2)'; x.beginPath(); x.moveTo(-60, i * 74 - 80); x.lineTo(W, i * 74 - 300); x.lineTo(W, i * 74 - 272); x.lineTo(-60, i * 74 - 52); x.fill(); } }
        if (s === 'clay') grain(5000, 0.07, 2.4, '150,80,80');
        if (s === 'doodle') { x.strokeStyle = 'rgba(90,150,220,.34)'; x.lineWidth = 1.6; for (let y = 30; y < H; y += 27) { x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); } x.strokeStyle = 'rgba(240,90,110,.5)'; x.beginPath(); x.moveTo(74, 0); x.lineTo(74, H); x.stroke(); grain(6000, 0.1, 1.2, '90,90,120'); }
        if (s === 'neon') { x.fillStyle = 'rgba(40,10,90,.12)'; for (let y = 0; y < H; y += 4) x.fillRect(0, y, W, 1.4); }
        if (s === 'retro') { x.fillStyle = 'rgba(10,0,40,.42)'; for (let y = 0; y < H; y += 4) x.fillRect(0, y, W, 1.8); for (let i = 0; i < W; i += 6) { x.fillStyle = 'rgba(255,60,90,.09)'; x.fillRect(i, 0, 2, H); x.fillStyle = 'rgba(60,140,255,.1)'; x.fillRect(i + 3, 0, 2, H); } const g = x.createRadialGradient(480, 270, 330, 480, 270, 600); g.addColorStop(0, 'rgba(5,0,20,0)'); g.addColorStop(1, 'rgba(5,0,20,.85)'); x.fillStyle = g; x.fillRect(0, 0, W, H); }
      }
      c.save(); c.globalCompositeOperation = 'multiply'; c.drawImage(this.tex, 0, 0); c.restore();
      if (s === 'retro') { c.fillStyle = 'rgba(180,220,255,.05)'; c.fillRect(0, (t * 130) % 700 - 100, W, 90); }
      if (s === 'watercolor') { if (!this.rim) { const R = this.rim = newCanvas(W, H), x = R.getContext('2d'); for (let i = 0; i < 120; i++) { const k = i / 120 * TAU, e = 1 / Math.max(Math.abs(Math.cos(k)), Math.abs(Math.sin(k))), a = 480 + Math.cos(k) * e * 520, b = 270 + Math.sin(k) * e * 308, r = 62 + hash(i, 11) * 48, g = x.createRadialGradient(a, b, r * 0.55, a, b, r); g.addColorStop(0, '#FFFBF2'); g.addColorStop(1, 'rgba(255,251,242,0)'); x.fillStyle = g; x.fillRect(0, 0, W, H); } } c.drawImage(this.rim, 0, 0); }
    }
    glow(c, x, y, r, col, a) { if (this.look.soft !== undefined) return; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
    weather(c, cam) {
      const w = this.world.weather, t = this.clock; if (!w || w === 'none') return; const N = { rain: 110, stars: 0, fog: 0, dust: 46, snow: 90 }[w] ?? 60, spin = (x, y, r, a, f) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = f; c.beginPath(); c.ellipse(0, 0, r, r * 0.55, 0, 0, TAU); c.fill(); c.restore(); }; c.save();
      if (w === 'fog') { for (let i = 0; i < 7; i++) { const x = ((i * 210 + t * (14 + i * 5)) % 1500) - 270, y = 250 + (i * 83) % 270, g = c.createRadialGradient(x, y, 0, x, y, 260); g.addColorStop(0, 'rgba(235,240,255,.3)'); g.addColorStop(1, 'rgba(235,240,255,0)'); c.fillStyle = g; c.fillRect(x - 260, y - 260, 520, 520); } }
      if (w === 'rain') { c.strokeStyle = 'rgba(200,225,255,.55)'; c.lineWidth = 2.2; c.beginPath(); }
      for (let i = 0; i < N; i++) {
        const a = hash(i, 5), b = hash(i, 6), z = 0.5 + hash(i, 7), up = w === 'embers' || w === 'bubbles', vy = { rain: 1100, snow: 80, embers: 90, bubbles: 75, dust: 12, leaves: 95, petals: 78, confetti: 150 }[w] || 80, fall = (b * 640 + t * vy * z) % 640, y = up ? 590 - fall : fall - 50, x = ((a * 1100 + Math.sin(t * 1.2 + i) * (w === 'rain' ? 0 : 34) + t * (w === 'rain' ? -190 : up ? 8 : 36) * z) % 1100 + 1100) % 1100 - 70;
        if (w === 'rain') { c.moveTo(x, y); c.lineTo(x - 5, y + 26 * z); }
        else if (w === 'snow') { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.arc(x, y, 4.2 * z, 0, TAU); c.fill(); }
        else if (w === 'petals') spin(x, y, 8 * z, t * 2 + i, i % 3 ? '#FFB3CC' : '#FFD9E6'); else if (w === 'leaves') spin(x, y, 10 * z, t * 2.4 + i, ['#E8842C', '#D9502B', '#F2B632'][i % 3]); else if (w === 'confetti') spin(x, y, 8 * z, t * 6 + i, ['#FF5A5F', '#FFD43B', '#5FE1FF', '#9B6BFF', '#6FDC7C'][i % 5]);
        else if (w === 'embers') { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.4 + 0.5 * Math.sin(t * 5 + i); c.fillStyle = i % 2 ? '#FF8A3D' : '#FFD43B'; c.beginPath(); c.arc(x, y, 3.6 * z, 0, TAU); c.fill(); }
        else if (w === 'bubbles') { c.strokeStyle = 'rgba(220,245,255,.75)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, 9 * z, 0, TAU); c.stroke(); c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(x - 3 * z, y - 3 * z, 2 * z, 0, TAU); c.fill(); }
        else if (w === 'dust') { c.fillStyle = 'rgba(255,240,200,.5)'; c.beginPath(); c.arc(x, y, 2.6 * z, 0, TAU); c.fill(); }
      }
      if (w === 'rain') { c.stroke(); c.strokeStyle = 'rgba(220,240,255,.6)'; for (let i = 0; i < 16; i++) { const k = (t * 2.2 + hash(i)) % 1, n = Math.floor(t * 2.2 + hash(i)), v = cam.p(hash(i, n) * 2.6 - 1.3, hash(i, n + 3) * 1.2); c.globalAlpha = 1 - k; c.beginPath(); c.ellipse(v[0], v[1], 22 * k * v[2], 7 * k * v[2], 0, 0, TAU); c.stroke(); } }
      c.restore();
    }
    get painted() { return !!this.cfg.painted && this.cfg.painted === (this.cfg.style || 'cartoon'); }
    tile(name) {
      const im = this.images[name]; if (!im) return null; this.tiles = this.tiles || {}; if (this.tiles[name]) return this.tiles[name];
      const make = (n) => { const t = newCanvas(n * 8, n * 4), x = t.getContext('2d'); for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { x.save(); x.translate((i + (i % 2)) * n, (j + (j % 2)) * n); x.scale(i % 2 ? -1 : 1, j % 2 ? -1 : 1); x.drawImage(im, 0, 0, n, n); x.restore(); } return t; };
      const big = make(192); return (this.tiles[name] = { n: 192, big, small: make(48), pat: this.buf ? this.buf.getContext('2d').createPattern(big, 'repeat') : null });
    }
    fill(c, name, x, y, w, h, scale = 0.6, ox = 0, oy = 0, r = 0) { const t = this.tile(name); if (!t || !t.pat) return false; c.save(); c.beginPath(); if (r) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.clip(); scale *= 256 / t.n; c.translate(ox, oy); c.scale(scale, scale); c.fillStyle = t.pat; c.fillRect((x - ox) / scale, (y - oy) / scale, w / scale, h / scale); c.restore(); return true; }
    plane(c, name, cam, x1, x2, scroll, size = 1.1, top = 0) {
      const t = this.tile(name), p = cam.p; if (!t || !t.pat) return false; const o = p(0, 0), a = p(0, 1), b = p(0, 2), e = p(1, 0);
      if (Math.abs(b[0] - a[0] - a[0] + o[0]) + Math.abs(b[1] - a[1] - a[1] + o[1]) < 0.01) {
        const k = size / t.n; c.save(); c.transform((e[0] - o[0]) * k, (e[1] - o[1]) * k, (a[0] - o[0]) * k, (a[1] - o[1]) * k, o[0], o[1]); const s = (scroll / k) % (t.n * 4); c.translate(0, -s); c.fillStyle = t.pat; c.fillRect(x1 / k, -4 / k + s, (x2 - x1) / k, 9 / k); c.restore(); return true;
      }
      const key = cam.hz || top; if (!cam.rows || cam.rowsAt !== key) { const L = cam.rows = []; cam.rowsAt = key; let y = 40; for (let sy = Math.max(-8, (cam.hz || top || -8) + 5); sy < H + 14; sy += 4) { while (y > -3 && p(0, y)[1] < sy) y -= Math.max(0.0015, Math.abs(p(0, y)[1] - sy) / 2500 * (1 + Math.max(0, y) * 0.5)); const m = p(0, y), n = p(1, y); L.push([sy, y, m[0], n[0] - m[0]]); } }
      const smooth = c.imageSmoothingEnabled; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'low';
      for (let i = 0; i < cam.rows.length; i++) { const [sy, y, cx, dx] = cam.rows[i], nx = cam.rows[i + 1] || cam.rows[i], w = size * dx, im = w < 130 ? t.small : t.big, n = im.width / 8, v = ((((y + scroll) / size) % 2) + 2) % 2 * n, sh = clamp(Math.abs(y - nx[1]) / size * n, 1, n * 1.9), full = w * 8, L = Math.max(-60, cx + x1 * dx), R = Math.min(W + 60, cx + x2 * dx); let k = Math.floor((L - cx) / full); if (full < 40) continue; for (; cx + k * full < R; k++) { const A = Math.max(L, cx + k * full), B = Math.min(R, cx + (k + 1) * full); if (B > A) c.drawImage(im, (A - cx - k * full) / full * im.width, v, (B - A) / full * im.width, sh, A, sy, B - A, 4.5); } }
      c.imageSmoothingEnabled = smooth; return true;
    }
    mood(c, x, y, w, h) { const T = TIMES[this.world.time]; if (!this.cfg.painted || !T || this.world.time === (this.cfg.world || {}).time) return; c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = T.dark ? 0.62 : 0.4; c.fillStyle = mix(T.sky[0], '#FFFFFF', T.dark ? 0.3 : 0.45); c.fillRect(x, y, w, h); c.restore(); }
    backdrop(c, P, hz, shift) {
      const big = this.images.backdrop;
      if (big) {
        const cut = big.height * 0.83, w = Math.max(860, (hz + 24) * big.width / cut), h = w * cut / big.width, per = w * 2, at = ((shift / 1400 * per) % per + per) % per, x0 = -40 - at; c.fillStyle = P.sky[0]; c.fillRect(-40, -40, W + 80, hz + 60);
        for (let i = 0; i < 4; i++) { const x = x0 + i * w; if (x > W + 60 || x + w < -60) continue; c.save(); c.translate(x + (i % 2 ? w : 0), 0); if (i % 2) c.scale(-1, 1); c.drawImage(big, 0, 0, big.width, cut, 0, hz + 14 - h, w + 1, h); c.restore(); }
        const T = TIMES[this.world.time] || {}, t = this.clock; if (T.bolt && (t % 5.3) < 0.14) { c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-40, -40, W + 80, hz + 60); } return;
      }
      const q = this.cfg.quality, hi = q === 'high', T = TIMES[(this.world || {}).time] || (hi ? { stars: 60, moon: 1, auto: 1 } : q === 'mid' ? { sun: 1, clouds: 'rgba(255,255,255,.92)' } : {}), g = c.createLinearGradient(0, 0, 0, hz + 30), t = this.clock; g.addColorStop(0, P.sky[0]); if (T.auto && P.sky === PAL.high.sky) g.addColorStop(0.55, '#5B2387'); g.addColorStop(1, P.sky[1]); c.fillStyle = g; c.fillRect(-40, -40, W + 80, hz + 90);
      if (T.nebula && q !== 'low') { this.glow(c, 230, hz * 0.4, 260, '#B83BFF', 0.34); this.glow(c, 640, hz * 0.7, 300, '#2F7BFF', 0.3); this.glow(c, 440, hz * 0.2, 190, '#FF4FA3', 0.22); }
      if (T.stars) { c.fillStyle = '#FFFFFF'; for (let i = 0; i < T.stars; i++) { const r = 1.4 + hash(i, 3) * 2; c.globalAlpha = 0.25 + 0.65 * Math.abs(Math.sin(i * 7 + t * 1.5)); c.fillRect(hash(i) * W, hash(i, 1) * hz * 0.8, r, r); } c.globalAlpha = 1; const m = (t * 0.23) % 1; if (m < 0.16) { c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.5; const x = 180 + m * 2600, y = 20 + m * 640; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 70, y - 18); c.stroke(); } }
      if (T.moon) { c.fillStyle = '#FFF3CF'; c.beginPath(); c.arc(770, 70, 32, 0, TAU); c.fill(); c.fillStyle = 'rgba(190,160,120,.35)'; [[760, 62, 7], [780, 78, 5], [776, 58, 4]].forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); }); this.glow(c, 770, 70, 150, '#FFCF8A', 0.55); }
      if (T.sun === 1 && q !== 'low') { this.glow(c, 170, 60, 210, '#FFF6C9', 0.75); c.save(); c.translate(170, 60); c.globalAlpha = 0.16; c.fillStyle = '#FFFFFF'; for (let i = 0; i < 9; i++) { c.rotate(TAU / 9 + t * 0.004); c.beginPath(); c.moveTo(0, 0); c.lineTo(520, -36); c.lineTo(520, 36); c.fill(); } c.restore(); }
      if (T.sun === 2) { c.fillStyle = '#FFE3A8'; c.beginPath(); c.arc(480, hz - 26, 78, 0, TAU); c.fill(); if (q !== 'low') this.glow(c, 480, hz - 26, 330, '#FF8A4A', 0.7); }
      if (T.rays && q !== 'low') { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 7; i++) { const x = i * 160 + Math.sin(t * 0.5 + i) * 40; c.fillStyle = `rgba(150,230,255,${0.07 + 0.05 * Math.sin(t + i * 2)})`; c.beginPath(); c.moveTo(x, -20); c.lineTo(x + 60, -20); c.lineTo(x + 150, hz + 120); c.lineTo(x - 30, hz + 120); c.fill(); } c.restore(); }
      if (T.clouds) { c.fillStyle = T.clouds; for (let i = 0; i < 6; i++) { const x = ((i * 230 + t * (7 + i * 2)) % 1300) - 160, y = 36 + (i * 47) % 84, z = 0.65 + (i % 3) * 0.3; c.beginPath(); c.ellipse(x, y, 62 * z, 17 * z, 0, 0, TAU); c.ellipse(x - 26 * z, y - 12 * z, 28 * z, 21 * z, 0, 0, TAU); c.ellipse(x + 16 * z, y - 18 * z, 35 * z, 28 * z, 0, 0, TAU); c.fill(); } }
      if (this.images.sky) c.drawImage(this.images.sky, 650, 14 + Math.sin(t * 0.6) * 7, 130, 156);
      if (T.bolt && (t % 5.3) < 0.14) { c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-40, -40, W + 80, hz + 90); c.strokeStyle = '#FFFFFF'; c.lineWidth = 4; c.beginPath(); let x = 200 + hash(Math.floor(t / 5.3)) * 560; c.moveTo(x, -10); for (let y = 20; y < hz; y += 26) { x += (hash(y, Math.floor(t)) - 0.5) * 60; c.lineTo(x, y); } c.stroke(); }
      if (!this.strip) {
        this.strip = this.makeStrip(P); const S = this.look, s = this.cfg.style, art = this.images.scenery, n = this.strip, x = n.getContext('2d');
        if (S.dark || (S.pal && art)) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = S.dark ? 'rgba(9,4,34,.62)' : s === 'comic' ? 'rgba(0,0,0,0)' : s === 'retro' ? 'rgba(42,14,94,.2)' : s === 'doodle' ? 'rgba(255,253,245,.45)' : 'rgba(255,246,232,.26)'; x.fillRect(0, 0, 1400, 260); }
        const rim = { neon: ['#FF4FC3', 2.5], paper: ['#FFFFFF', 5], comic: ['#000000', 4], doodle: ['#2F3E8F', 2.2] }[s];
        if (rim) { const m = newCanvas(1400, 260), y = m.getContext('2d'); if (s === 'neon') { y.shadowColor = rim[0]; y.shadowBlur = 14; } around(y, tint(n, rim[0]), rim[1], 10); y.shadowBlur = 0; y.drawImage(n, 0, 0); this.strip = m; }
      } const w = 1400, x = -((shift % w) + w) % w; for (let i = 0; i < 3; i++) c.drawImage(this.strip, x + i * w, hz + 16 - 260);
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
      const G = this.world.ground, lo = this.cfg.quality === 'low', base = Math.floor(this.scroll / (step * 2)) * 2, side = this.view === 'side' ? 1.45 : far, t = this.clock, info = GROUNDS[G] || {}, max = cam.far ? 13 : n1;
      if (this.tile('floor') && this.tile('side')) {
        const w = this.scroll, dark = (x1, x2, a) => { c.globalAlpha = a; for (let i = Math.min(n1, 16); i >= n0; i--) poly(x1, x2, i * step, i * step + step + 0.01, '#1A1030'); c.globalAlpha = 1; };
        this.plane(c, 'side', cam, -far * 1.6, -1.18, w, 1.5); this.plane(c, 'side', cam, 1.18, side === far ? far * 1.6 : side, w, 1.5); dark(-1.34, 1.34, 0.12); dark(-1.24, 1.24, 0.2); this.plane(c, 'floor', cam, -1.18, 1.18, w, 1.18);
        if (race) for (let i = n1; i >= n0; i--) { const k = ((i % 2) + 2) % 2, y1 = i * step - off; if (k) { c.globalAlpha = 0.55; poly(-0.375, -0.345, y1, y1 + step, '#FFFFFF'); poly(0.345, 0.375, y1, y1 + step, '#FFFFFF'); c.globalAlpha = 1; } }
      } else for (let i = n1; i >= n0; i--) {
        const y1 = i * step - off, y2 = y1 + step + 0.006, k = ((i % 2) + 2) % 2, w = i + base, mid = (a) => y1 + step * a; poly(-far, side, y1, y2, P.grass[k]);
        if (!lo && i < max) for (let j = 0; j < 4; j++) { const right = j % 2, h = hash(w, j), x = right ? 1.34 + h * (side - 1.34) * 0.4 : -1.34 - h * (far - 1.34) * 0.4, y = mid(hash(w, j + 9)), v = p(x, y), z = v[2]; if (right && x > side) continue;
          if (info.hot) { c.fillStyle = `rgba(255,220,90,${0.35 + 0.3 * Math.sin(t * 3 + w + j)})`; c.beginPath(); c.ellipse(v[0], v[1], 46 * z, 12 * z, 0, 0, TAU); c.fill(); }
          else if (info.wet) { c.strokeStyle = 'rgba(255,255,255,.4)'; c.lineWidth = 3 * z; c.beginPath(); c.moveTo(v[0] - 34 * z, v[1]); c.quadraticCurveTo(v[0], v[1] - 8 * z * Math.sin(t * 2 + j), v[0] + 34 * z, v[1]); c.stroke(); }
          else if (h > 0.72) { c.fillStyle = ['#FF8FB3', '#FFE066', '#FFFFFF'][w % 3 < 0 ? 0 : w % 3]; c.beginPath(); c.arc(v[0], v[1] - 7 * z, 6 * z, 0, TAU); c.fill(); }
          else { c.strokeStyle = 'rgba(0,0,0,.16)'; c.lineWidth = 3.5 * z; c.beginPath(); c.moveTo(v[0] - 7 * z, v[1] - 13 * z); c.lineTo(v[0], v[1]); c.lineTo(v[0] + 7 * z, v[1] - 13 * z); c.stroke(); } }
        poly(-1.24, 1.24, y1, y2, P.edge); poly(-1.18, 1.18, y1, y2, way[k]);
        if (!lo && i < max) {
          const col = (x) => 'rgba(' + x + ')';
          if (race || info.line) { if (k) { poly(-0.38, -0.34, y1, y2, P.edge); poly(0.34, 0.38, y1, y2, P.edge); } }
          else if (G === 'wood') { for (let j = -5; j <= 5; j++) poly(j * 0.215 - 0.008, j * 0.215 + 0.008, y1, y2, col('60,25,5,.35')); poly(-1.18, 1.18, y1, y1 + 0.012, col('60,25,5,.22')); }
          else if (G === 'neon' || G === 'metal') { const l = G === 'neon' ? '95,225,255,.55' : '20,25,45,.4'; for (let j = -3; j <= 3; j++) poly(j * 0.33 - 0.007, j * 0.33 + 0.007, y1, y2, col(l)); poly(-1.18, 1.18, y1, y1 + 0.014, col(l)); if (G === 'neon' && hash(w) > 0.6) { const j = Math.floor(hash(w, 2) * 7) - 3; poly(j * 0.33 + 0.01, j * 0.33 + 0.32 > 1.18 ? 1.18 : j * 0.33 + 0.32, y1, y2, col(`255,79,163,${0.18 + 0.16 * Math.sin(t * 3 + w)}`)); } }
          else if (G === 'water' || G === 'ice' || info.hot) for (let j = 0; j < 3; j++) { const v = p(hash(w, j + 20) * 2.1 - 1.05, mid(hash(w, j + 30))), z = v[2]; c.strokeStyle = info.hot ? `rgba(255,140,50,${0.5 + 0.4 * Math.sin(t * 2 + w + j)})` : 'rgba(255,255,255,.55)'; c.lineWidth = 4 * z; c.beginPath(); if (G === 'ice' || info.hot) { c.moveTo(v[0] - 34 * z, v[1] - 7 * z); c.lineTo(v[0] - 4 * z, v[1] + 3 * z); c.lineTo(v[0] + 30 * z, v[1] - 8 * z); } else { c.moveTo(v[0] - 36 * z, v[1]); c.quadraticCurveTo(v[0], v[1] - 14 * z * Math.sin(t * 2.4 + w + j), v[0] + 36 * z, v[1]); } c.stroke(); }
          else if (G === 'sand' || G === 'snow' || G === 'grass' || G === 'cloud') for (let j = 0; j < 5; j++) { const v = p(hash(w, j + 40) * 2.2 - 1.1, mid(hash(w, j + 50))), z = v[2]; c.fillStyle = G === 'grass' ? 'rgba(20,80,20,.2)' : G === 'sand' ? 'rgba(150,90,20,.2)' : 'rgba(120,160,210,.24)'; c.beginPath(); c.ellipse(v[0], v[1], (G === 'cloud' ? 40 : 15) * z, (G === 'cloud' ? 11 : 4.5) * z, 0, 0, TAU); c.fill(); }
          else if (G === 'carpet') { poly(-1.06, -1, y1, y2, col('255,212,90,.85')); poly(1, 1.06, y1, y2, col('255,212,90,.85')); if (k) { const v = p(0, mid(0.5)), z = v[2]; c.fillStyle = 'rgba(255,212,90,.5)'; c.beginPath(); c.ellipse(v[0], v[1], 38 * z, 13 * z, 0, 0, TAU); c.fill(); } }
          else for (let j = -3; j < 3; j++) { const o = k ? 0.19 : 0, x = j * 0.39 + o; if (x > -1.18) poly(x - 0.006, x + 0.006, y1, y2, col('70,50,40,.18')); if (hash(w, j) > 0.7) poly(Math.max(-1.18, x), Math.min(1.18, x + 0.38), y1, y2, col('255,255,255,.17')); if (j === 0) poly(-1.18, 1.18, y1, y1 + 0.012, col('70,50,40,.16')); }
        } else if (race && k) { poly(-0.38, -0.34, y1, y2, P.edge); poly(0.34, 0.38, y1, y2, P.edge); }
      }
      if (cam.far && this.cfg.quality !== 'low') { const g = c.createLinearGradient(0, cam.hz + 6, 0, cam.hz + 90); g.addColorStop(0, P.fog); g.addColorStop(1, 'rgba(255,255,255,0)'); c.globalAlpha = 0.8; c.fillStyle = g; c.fillRect(-40, cam.hz + 6, W + 80, 90); c.globalAlpha = 1; }
    }
    draw() {
      const q = this.cfg.quality, P = this.colors(), T = TIMES[this.world.time] || {}, cam = CAMS[this.view], lo = q === 'low', hi = q === 'high', wet = !lo && ((GROUNDS[this.world.ground] || {}).wet || this.world.weather === 'rain'), race = this.cfg.genre === 'racing', main = this.cx, S = this.look, R = S.res || (lo ? (this.cfg.style ? 0.5 : 0.25) : 1), soft = S.soft !== undefined;
      if (this.buf.width !== W * R) { this.buf.width = W * R; this.buf.height = H * R; }
      const c = this.buf.getContext('2d'); c.setTransform(R, 0, 0, R, 0, 0); c.imageSmoothingEnabled = R > 0.45;
      const sh = this.shake * this.shake * 15; c.save(); c.translate(480, 270); const z = (this.zoom || 1) * (1 + (this.boost > 0 ? 0.025 : 0)); c.scale(z, z); c.rotate((sh ? Math.sin(this.t * 70) * sh * 0.0012 : 0) - (cam.far ? this.vx * 0.008 : 0)); c.translate(-480 + Math.sin(this.t * 91) * sh, -270 + Math.cos(this.t * 77) * sh);
      if (this.mod) this.mod.draw(this, c, P); else {
      if (cam.hz) this.backdrop(c, P, cam.hz, cam.far ? this.px * 26 : this.scroll * 150); this.floor(c, P, cam); if (S.gray) { c.globalCompositeOperation = 'saturation'; c.fillStyle = '#808080'; c.fillRect(-60, -60, W + 120, H + 120); c.globalCompositeOperation = 'source-over'; }
      const list = [], put = (name, x, y, h, o = {}) => { if ((name === 'tree' || name === 'lamp') && this.bare(name)) return; const v = cam.p(x, y); list.push({ name, v, h, ...o }); };
      const gap = 0.6, o2 = this.scroll % (gap * 4); for (let i = cam.far ? 12 : 7; i >= -4; i--) { const y = i * gap - o2, k = ((i % 4) + 4) % 4; if (y < -0.3 && cam.far) continue; const s = this.view === 'side' ? [1.36] : cam.far ? [-1.52, 1.52, -2.6, 2.7] : [-1.52, 1.52, -2.35, 2.35]; s.forEach((x, j) => { if (j > 1 && hash(i + Math.floor(this.scroll / (gap * 4)) * 4, j) < 0.45) return; if ((k + j) % 2) put('tree', x * (1 + (k === 3 ? 0.2 : 0)), y, 250, { a: P.leaf[(k + j) % 4 === 1 ? 1 : 0], b: P.trunk }); else put('lamp', x, y, 230, { lamp: 1 }); }); }
      const cols = ['#FF6B6B', '#FFB02E', '#9B6BFF', '#2EC4B6'], view = this.view === 'side' ? 'carSide' : this.view === 'top' || this.view === 'bird' ? 'carTop' : 'carBack', stepF = Math.floor(this.scroll * 13) % 2;
      this.foes.forEach((e) => race ? put(view, e.x, e.y, 215, { a: cols[e.c], light: '#FF4048' }) : put('prof', e.x, e.y, 205, { f: Math.floor(e.ph * 5) % 2, b: e.art, hit: e.hit > 0, rot: Math.sin(e.ph * 6) * 0.07, squash: Math.sin(e.ph * 12) * 0.035, up: Math.abs(Math.sin(e.ph * 6)) * 9 }));
      if (this.boss) put('prof', this.boss.x, this.boss.y, 370, { f: Math.floor(this.boss.ph * 4) % 2, a: 1, hit: this.boss.hit > 0, rot: Math.sin(this.boss.ph * 2.4) * 0.05, squash: Math.sin(this.boss.ph * 5) * 0.03, light: '#FF2F5E' });
      this.gems.forEach((g) => put('gem', g.x, g.y, 95, { up: 12 + Math.sin(this.clock * 6 + g.x * 9) * 7, rot: Math.sin(this.clock * 3 + g.y * 8) * 0.2, light: this.world.accent }));
      this.shots.forEach((s) => put('paper', s.x, s.y, 105, { rot: Math.sin(s.r) * 0.5, up: 34, light: s.hot ? '#FF4B4B' : 0 })); this.items.forEach((i) => put('coffee', i.x, i.y, 115, { up: 16 + Math.sin(this.clock * 5) * 9, light: '#FFD43B' }));
      this.bullets.forEach((b) => { const a = cam.p(b.x, b.y), d = cam.p(b.x + b.vx * 0.05, b.y + 0.06); put('pencil', b.x, b.y, 74 * (b.sz || 1), { a: b.art, rot: b.k === 'boomerang' ? this.clock * 16 : Math.atan2(d[1] - a[1], d[0] - a[0]) + Math.PI / 2, up: 46, noShadow: 1, light: this.world.accent, from: cam.p(b.x - b.vx * 0.08, b.y - 0.1) }); });
      if (!(this.safe > 0 && Math.floor(this.safe * 14) % 2 && this.playing)) race ? put(view, this.px, this.py, 235, { a: '#2F55F2', me: 1, up: this.z * 190, rot: this.vx * (cam.far ? 0.06 : 0) }) : put(this.view === 'side' ? 'studentSide' : 'studentBack', this.px, this.py, 225, { f: stepF, me: 1, rot: this.vx * 0.09, bob: stepF * 5, up: this.z * 190, squash: this.z ? -0.06 : (stepF ? 0.025 : -0.02) });
      list.sort((a, b) => a.v[1] - b.v[1]).forEach((e) => {
        const [x, y, s] = e.v, h = e.h * s, w = h * 200 / 240, up = (e.up || 0) * s + (e.bob || 0) * s; if (x < -200 || x > W + 200 || y - h > H + 60 || h < 5) return;
        if (wet && !e.noShadow) { c.save(); c.translate(x, y); c.scale(1, -0.55); c.globalAlpha = 0.24; c.drawImage(this.sprite(e.name, e.f || 0, e.a, e.b), -w / 2, -h * 0.98 - up, w, h); c.restore(); }
        if (!e.noShadow) { c.fillStyle = hi ? 'rgba(10,4,40,.5)' : 'rgba(40,30,80,.24)'; if (!lo) { c.beginPath(); c.ellipse(x, y, w * 0.34, w * 0.1, 0, 0, TAU); c.fill(); } }
        if (hi && (e.light || e.lamp || e.me)) this.glow(c, x, e.lamp ? y - h * 0.78 : y - h * 0.4 - up, h * (e.lamp ? 0.62 : 0.72), e.lamp ? '#FFC670' : e.light || '#5FE1FF', e.lamp ? 0.75 : 0.42);
        if (e.from && !lo) { const g = c.createLinearGradient(e.from[0], e.from[1] - up, x, y - up); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, this.world.accent); c.strokeStyle = g; c.lineWidth = 11 * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(e.from[0], e.from[1] - up); c.lineTo(x, y - up); c.stroke(); }
        c.save(); c.translate(x, y - up); if (e.rot) { c.translate(0, -h * 0.45); c.rotate(e.rot); c.translate(0, h * 0.45); } if (e.squash) c.scale(1 - e.squash, 1 + e.squash); const im = this.sprite(e.name, e.f || 0, e.a, e.b); c.drawImage(im, -w / 2, -h * 0.98, w, h); if (e.hit) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.75; c.drawImage(im, -w / 2, -h * 0.98, w, h); c.drawImage(im, -w / 2, -h * 0.98, w, h); } c.restore();
      });
      }
      if (this.beam > 0) { const n = [0.05, 0.3, 0.6, 1, 1.6].map((y) => cam.p(this.px, this.py + y)), u = this.gun.size * (1 + (this.gun.count - 1) * 0.35) * (1 + Math.sin(this.clock * 60) * 0.12); c.save(); c.lineCap = 'round'; if (!lo) c.globalCompositeOperation = 'lighter'; [[46, 0.3, this.world.accent], [24, 0.65, this.world.accent], [9, 1, '#FFFFFF']].forEach(([w, a, col]) => { c.globalAlpha = a; c.strokeStyle = col; for (let i = 0; i < 4; i++) { c.lineWidth = w * u * n[i][2]; c.beginPath(); c.moveTo(n[i][0], n[i][1] - 60 * n[i][2]); c.lineTo(n[i + 1][0], n[i + 1][1] - 60 * n[i + 1][2]); c.stroke(); } }); c.restore(); }
      if (this.muzzle > 0 && !lo) { const v = cam.p(this.px, this.py + 0.06); this.glow(c, v[0], v[1] - 95 * v[2], 80 * v[2], this.world.accent, 0.8); }
      if (this.shield > 0) { const v = cam.p(this.px, this.py), z = v[2]; c.globalAlpha = 0.35 + 0.2 * Math.sin(this.clock * 20); c.fillStyle = '#5FE1FF'; c.beginPath(); c.arc(v[0], v[1] - 105 * z, 135 * z, 0, TAU); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#FFFFFF'; c.lineWidth = 5 * z; c.stroke(); }
      this.rings.forEach((q) => { const k = 1 - q.l / 0.45; c.globalAlpha = 1 - k; c.strokeStyle = q.c; c.lineWidth = 14 * (1 - k) + 1; c.beginPath(); c.ellipse(q.x, q.y, q.r * ease(k), q.r * ease(k) * 0.72, 0, 0, TAU); c.stroke(); }); c.globalAlpha = 1;
      this.parts.forEach((p) => { c.globalAlpha = clamp(p.l / p.m * 1.4, 0, 1); c.fillStyle = p.c; if (hi) c.globalCompositeOperation = 'lighter'; if (p.sq) { c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillRect(-p.r, -p.r * 0.7, p.r * 2, p.r * 1.4); c.restore(); } else { c.beginPath(); c.arc(p.x, p.y, p.r * clamp(p.l / p.m + 0.3, 0, 1), 0, TAU); c.fill(); } }); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over';
      if ((this.boost > 0 || race) && !lo && !this.mod) { c.strokeStyle = '#FFFFFF'; c.lineWidth = 3; c.globalAlpha = this.boost > 0 ? 0.55 : 0.2; for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + Math.sin(i * 9.7) * 0.2, r = 370 + ((i * 97 + this.clock * 900) % 190); c.beginPath(); c.moveTo(480 + Math.cos(a) * r, 270 + Math.sin(a) * r * 0.72); c.lineTo(480 + Math.cos(a) * (r + 90), 270 + Math.sin(a) * (r + 90) * 0.72); c.stroke(); } c.globalAlpha = 1; }
      this.mood(c, -60, -60, W + 120, H + 120); this.weather(c, cam);
      c.restore();
      main.setTransform(1, 0, 0, 1, 0, 0); main.imageSmoothingEnabled = R > 0.45; main.drawImage(this.buf, 0, 0, W, H);
      if (S.bloom === undefined ? hi : S.bloom && !lo) { const b = this.small.getContext('2d'); b.drawImage(this.buf, 0, 0, 120, 68); main.save(); main.globalCompositeOperation = 'lighter'; main.globalAlpha = S.bloom === undefined ? (this.world.time && !T.dark ? 0.09 : 0.26) : S.bloom; main.drawImage(this.small, 0, 0, W, H); main.restore(); }
      if (!lo && !soft) { if (!this.vig) { const g = main.createRadialGradient(480, 260, 300, 480, 270, 640); g.addColorStop(0, 'rgba(20,8,50,0)'); g.addColorStop(1, 'rgba(20,8,50,.5)'); this.vig = g; } main.fillStyle = this.vig; main.fillRect(0, 0, W, H); }
      if (T.tint && !lo && !S.gray && !this.cfg.painted) { main.fillStyle = T.tint; main.fillRect(0, 0, W, H); }
      this.paint(main, this.clock);
      if (this.wipe > 0) { main.fillStyle = `rgba(255,255,255,${this.wipe * 1.4})`; main.fillRect(0, 0, W, H); }
      if (this.flash > 0) { main.fillStyle = `rgba(255,50,60,${this.flash})`; main.fillRect(0, 0, W, H); }
      if (this.playing || !this.mod) this.pops.forEach((p) => this.text(p.text, p.x, p.y, p.size * (1 + Math.max(0, p.l - 0.75) * 2.6), p.c, 'center', clamp(p.l * 3, 0, 1)));
      if (this.cfg.mode === 'trailer') this.captions(); else if (this.cfg.hud || (this.mod && this.mod.board)) { this.hud(); if (this.playing && !this.over) { main.save(); this.run('onDraw', main); main.restore(); } }
    }
    text(s, x, y, size, col = '#FFFFFF', al = 'left', a = 1, sw = 0.24) { const c = this.cx; c.save(); c.globalAlpha = a; c.font = `${Math.round(size)}px ${FONT}`; c.textAlign = al; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = size * sw; c.strokeStyle = INK; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); c.restore(); }
    hud() {
      const c = this.cx, left = Math.max(0, this.tune.time - this.t);
      if (!this.playing) { c.fillStyle = 'rgba(20,12,50,.45)'; c.fillRect(0, 0, W, H); this.text(this.cfg.title, 480, 215, 58, '#FFFFFF', 'center'); { const a = { jump: '점프', dash: '대시', shield: '방패' }[this.play.action], h = this.mod ? (this.mod.keys || []).map(([k, v]) => (k ? k + ': ' : '') + v).join('   ') : [this.play.move === 'free' ? '방향키: 자유 이동' : '방향키: 이동', this.play.mode === 'shoot' && this.cfg.genre !== 'racing' ? '스페이스: 공격' : '', a ? 'Shift: ' + a : ''].filter(Boolean).join('   '); if (this.mod) this.note(h, 480, 356, 820, 20, '#FFFFFF', 3); else this.text(h, 480, 356, 22, '#FFFFFF', 'center'); } if (this.mod) { c.fillStyle = 'rgba(20,12,50,.35)'; c.fillRect(0, 0, W, H); } this.text('클릭하거나 스페이스를 눌러 시작', 480, 300, 28, '#FFD43B', 'center', 0.75 + Math.sin(this.clock * 4) * 0.25); return; }
      const own = this.mod && this.mod.ownHud; if (!own) {
      this.text(Math.floor(this.score).toLocaleString(), 28, 42, 40); if (this.combo > 1) this.text(this.combo + ' 콤보', 28, 84, 24 + Math.min(this.combo, 12), this.combo > 9 ? '#FF8A3D' : '#FFD43B');
      c.fillStyle = INK; c.beginPath(); c.roundRect(330, 26, 300, 24, 12); c.fill(); c.fillStyle = left < 10 ? '#FF5A5F' : '#FFD43B'; c.beginPath(); c.roundRect(335, 31, Math.max(14, 290 * left / this.tune.time), 14, 7); c.fill(); this.text(Math.ceil(left) + '초', 480, 66, 21, '#FFFFFF', 'center');
      for (let i = 0; i < this.tune.lives; i++) { const x = 928 - (this.tune.lives - 1 - i) * 40, h = new Path2D('M0 12C-26-6-14-24 0-12 14-24 26-6 0 12z'); c.save(); c.translate(x, 44); c.fillStyle = i < this.lives ? '#FF4B5C' : '#4B4F6B'; c.strokeStyle = INK; c.lineWidth = 5; c.stroke(h); c.fill(h); c.restore(); }
      } if (this.mod && this.mod.hud) this.mod.hud(this, c);
      const bars = (this.cfg.levels && !this.mod ? [{ label: `${this.cfg.levels.label} Lv.${this.level}`, value: this.xp, max: this.need(), color: '#5FE1FF' }] : []).concat(this.bars || []);
      bars.slice(0, 4).forEach((b, i) => { const y = 504 - i * 32; c.fillStyle = INK; c.beginPath(); c.roundRect(240, y, 480, 22, 11); c.fill(); c.fillStyle = b.color || '#5FE1FF'; c.beginPath(); c.roundRect(244, y + 4, Math.max(14, 472 * clamp(b.value / b.max || 0, 0, 1)), 14, 7); c.fill(); this.text(b.label || '', 480, y + 11, 18, '#FFFFFF', 'center'); });
      if (this.boss && this.boss.max) { const b = this.boss; c.fillStyle = INK; c.beginPath(); c.roundRect(230, 92, 500, 24, 12); c.fill(); c.fillStyle = '#FF3B5C'; c.beginPath(); c.roundRect(235, 97, Math.max(14, 490 * Math.max(0, b.hp) / b.max), 14, 7); c.fill(); this.text(this.words.boss, 480, 104, 20, '#FFFFFF', 'center'); }
      if (this.over) {
        const v = this.score * (this.mod ? this.mod.scale || 1 : this.cfg.genre === 'racing' ? 2.4 : this.play.mode === 'shoot' ? 1 : 1.9), g = v > 12000 ? 'A+' : v > 8000 ? 'A' : v > 4500 ? 'B+' : v > 2000 ? 'C' : 'F', k = ease(this.overT * 2.4); c.fillStyle = `rgba(20,12,50,${0.68 * k})`; c.fillRect(0, 0, W, H);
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
    cv.width = W; cv.height = H; const g = Object.create(Game.prototype), c = cv.getContext('2d'); Object.assign(g, { draw: null, cfg: { quality: 'high', art: {}, ...cfg }, cache: {}, images: {}, clock: 0, cx: c, world: { accent: '#FFD43B', ...cfg.world } }); g.loadArt();
    const still = matchMedia('(prefers-reduced-motion: reduce)'), small = newCanvas(120, 68), P = g.colors(); let last = 0, raf, seen = true, cost = 0;
    const io = new IntersectionObserver((e) => { seen = e[0].isIntersecting; }); io.observe(cv);
    const spr = (name, x, y, h, rot, f, a) => { const w = h / 1.2; c.save(); c.translate(x, y - h / 2); c.rotate(rot || 0); c.drawImage(g.sprite(name, f || 0, a), -w / 2, -h / 2, w, h); c.restore(); };
    const draw = () => {
      const t = g.clock, bx = 650, by = 240; c.setTransform(1, 0, 0, 1, 0, 0); g.backdrop(c, P, 330, t * 14);
      const f = c.createLinearGradient(0, 330, 0, H); f.addColorStop(0, P.fog); f.addColorStop(0.3, P.path[1]); f.addColorStop(1, '#1C124A'); c.fillStyle = f; c.fillRect(0, 338, W, H);
      c.save(); c.translate(bx, by); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 18; i++) { c.rotate(TAU / 18); c.fillStyle = `rgba(255,120,90,${i % 2 ? 0.05 : 0.13})`; c.beginPath(); c.moveTo(0, 0); c.lineTo(1100, -90 - Math.sin(t + i) * 26); c.lineTo(1100, 90); c.fill(); } c.restore();
      g.glow(c, bx, by, 420, '#FF2F5E', 0.85); spr('prof', bx, 600 + Math.sin(t * 1.6) * 7, 580, Math.sin(t * 0.8) * 0.02, 0, 1);
      for (let i = 0; i < 17; i++) { const z = (i / 17 + t * 0.16) % 1, a = i * 2.4 + 0.5, d = 130 + z * z * 900; c.globalAlpha = clamp(z * 5, 0, 1); spr('paper', bx + Math.cos(a) * d, by + 90 + Math.sin(a) * d * 0.62, 40 + z * z * 230, t * (i % 2 ? 1 : -1) + i); } c.globalAlpha = 1;
      const k = Math.floor(t * 9) % 2; c.fillStyle = 'rgba(10,4,40,.55)'; c.beginPath(); c.ellipse(230, 402, 105, 17, 0, 0, TAU); c.fill(); g.glow(c, 230, 290, 200, '#5FE1FF', 0.6); c.save(); c.translate(460, 0); c.scale(-1, 1); spr('studentSide', 230, 408 - k * 9, 270, 0.09, k); c.restore();
      c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; for (let i = 0; i < 16; i++) { const x = W + 200 - ((i * 173 + t * 1500) % 1400), y = 60 + (i * 97) % 440; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 130, y); c.stroke(); } g.paint(c, t);
      small.getContext('2d').drawImage(cv, 0, 0, 120, 68); c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.24; c.drawImage(small, 0, 0, W, H); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
    };
    g.clock = 1.3; draw();
    const loop = (n) => { raf = requestAnimationFrame(loop); if (!seen || still.matches || n - last < Math.max(33, cost * 5)) return; g.clock += Math.min(0.06, (n - last) / 1000); last = n; const a = performance.now(); draw(); cost = lerp(cost, performance.now() - a, 0.1); }; raf = requestAnimationFrame(loop);
    return { destroy: () => { cancelAnimationFrame(raf); io.disconnect(); }, set: () => {} };
  }
  function drawSprite(canvas, name, quality, f, a, b) { canvas.width = 400; canvas.height = 480; const g = { cfg: { quality: quality || 'mid' }, cache: {}, images: {} }; canvas.getContext('2d').drawImage(Game.prototype.sprite.call(g, name, f || 0, a, b), 0, 0, 400, 480); }
  window.HanGame = { modes: MODES, kit: { W, H, TAU, INK, FONT, clamp, lerp, ease, hash, mix, GROUNDS }, create: (cv, cfg) => new Game(cv, cfg), poster, drawSprite };
})();
