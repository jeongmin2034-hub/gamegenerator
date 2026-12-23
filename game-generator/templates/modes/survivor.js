HanGame.modes.survivor = (() => {
  const { W, H, TAU, clamp, hash } = HanGame.kit;
  const VIEW = { top: [0.8, 0.92], bird: [0.58, 0.92], quarter: [0.8, 0.62] };
  const UP = { bolt: ['추적 탄환', '가까운 적을 자동으로 공격'], orbit: ['회전 칼날', '주위를 돌며 적을 벤다'], nova: ['충격파', '주변의 적을 밀어낸다'], chain: ['번개', '무작위 적에게 내리꽂는다'], mine: ['지뢰', '지나간 자리에서 터진다'], power: ['공격력 증가', '모든 피해가 커진다'], rate: ['공격 속도', '더 자주 공격한다'], speed: ['이동 속도', '더 빨리 움직인다'], magnet: ['자석', '경험치를 멀리서 당긴다'], heal: ['체력 회복', '하트를 하나 채운다'] };
  const name = (g, k) => (g.cfg.data.upgrades || {})[k] || UP[k][0];
  const p = (g, x, y) => { const s = g.s, v = VIEW[g.cfg.camera] || VIEW.top; return [480 + (x - s.x) * v[0], 300 + (y - s.y) * v[0] * v[1], v[0]]; };
  function hit(g, e, d, push = 0) {
    const s = g.s; e.hp -= d * (1 + (s.lv.power || 0) * 0.35); e.hit = 0.1; const a = Math.atan2(e.y - s.y, e.x - s.x); if (!e.boss) { e.x += Math.cos(a) * push; e.y += Math.sin(a) * push; }
    if (e.hp > 0 || e.dead) return; e.dead = 1; g.kills++; g.combo++; g.comboT = 2.4; g.best = Math.max(g.best, g.combo); g.score += Math.round((e.boss ? 2500 : 20 + e.k * 15) * (1 + Math.min(g.combo, 50) * 0.02));
    g.burst(e.x, e.y, e.boss ? 80 : 7, ['#FFD43B', '#FFFFFF', '#FF5A5F'], e.boss ? 1.8 : 0.7); g.beep(e.boss ? 200 : 300 + g.rnd(120), e.boss ? 0.6 : 0.07, 'sawtooth', 70, e.boss ? 0.1 : 0.025); g.run('onKill', e);
    for (let i = 0; i < (e.boss ? 24 : 1); i++) s.gems.push({ x: e.x + (i ? g.rnd(-90, 90) : 0), y: e.y + (i ? g.rnd(-90, 90) : 0), v: 1 + e.k });
    if (g.rnd() < 0.012) s.food.push({ x: e.x, y: e.y }); if (e.boss) { g.boss = null; g.shake = 1.3; g.pop(e.x, e.y, g.words.bossDown, '#FFD43B', 46); }
  }
  const near = (g, n) => g.s.es.filter((e) => Math.abs(e.x - g.s.x) < 700).sort((a, b) => Math.hypot(a.x - g.s.x, a.y - g.s.y) - Math.hypot(b.x - g.s.x, b.y - g.s.y)).slice(0, n);
  const ring = (g, x, y, r, c) => { const [sx, sy, z] = p(g, x, y); g.rings.push({ x: sx, y: sy, r: r * z, l: 0.45, c }); };
  function take(g, k) { const s = g.s; s.lv[k] = (s.lv[k] || 0) + 1; if (k === 'heal') g.lives = Math.min(g.tune.lives, g.lives + 1); s.cards = null; g.safe = Math.max(g.safe, 0.8); g.pop(s.x, s.y, name(g, k) + '!', '#5FE1FF', 34); ring(g, s.x, s.y, 260, '#5FE1FF'); near(g, 60).forEach((e) => { if (Math.hypot(e.x - s.x, e.y - s.y) < 230) hit(g, e, 1, 60); }); g.beep(440, 0.3, 'triangle', 1300, 0.08); }
  const card = (i) => [105 + i * 260, 170, 230, 230];
  return {
    time: 90, scale: 1.7, p, keys: [['방향키', '이동'], ['1 2 3', '강화 고르기'], ['마우스', '누른 쪽으로 이동']],
    init(g) { g.s = { x: 0, y: 0, vx: 0, vy: 1, es: [], shots: [], gems: [], mines: [], food: [], bolts: [], lv: { bolt: 1 }, cd: {}, xp: 0, need: 4, level: 1, spawn: 0, cards: null, sel: 1, wait: 0, turn: 0, face: 1 }; },
    step(g, dt) {
      const s = g.s, K = g.keys, T = g.tap;
      if (s.cards) {
        g.t -= dt; s.wait += dt; if (T.ArrowLeft) s.sel = (s.sel + 2) % 3; if (T.ArrowRight) s.sel = (s.sel + 1) % 3;
        let i = ['Digit1', 'Digit2', 'Digit3'].findIndex((k) => T[k]); if (T.Space && s.wait > 0.35) i = s.sel;
        [0, 1, 2].forEach((n) => { const [x, y, w, h] = card(n); if (g.mx > x && g.mx < x + w && g.my > y && g.my < y + h) { if (g.moved) s.sel = n; if (T.mouse && s.wait > 0.25) i = n; } });
        if (g.auto && s.wait > 0.7) i = Math.floor(g.rnd(3)); if (i >= 0) take(g, s.cards[i]); return;
      }
      let dx = (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0), dy = (K.ArrowDown ? 1 : 0) - (K.ArrowUp ? 1 : 0); if (!dx && !dy && K.mouse) { dx = (g.mx - 480) / 90; dy = (g.my - 280) / 90; }
      if (g.auto) { near(g, 14).forEach((e) => { const d = Math.max(30, Math.hypot(e.x - s.x, e.y - s.y)); if (d < 240) { dx -= (e.x - s.x) / d * 160 / d; dy -= (e.y - s.y) / d * 160 / d; } }); const m = s.gems.slice().sort((a, b) => Math.hypot(a.x - s.x, a.y - s.y) - Math.hypot(b.x - s.x, b.y - s.y))[0]; if (m) { const d = Math.hypot(m.x - s.x, m.y - s.y) + 1; dx += (m.x - s.x) / d * 0.6; dy += (m.y - s.y) / d * 0.6; } }
      const l = Math.max(1, Math.hypot(dx, dy)), v = 215 * (1 + (s.lv.speed || 0) * 0.14); s.mv = Math.abs(dx) + Math.abs(dy) > 0.1; s.x += dx / l * v * dt; s.y += dy / l * v * dt; if (Math.abs(dx) > 0.1) s.face = Math.sign(dx);
      const D = g.hard, prog = g.t / g.tune.time; s.spawn -= dt;
      if (s.spawn <= 0 && s.es.length < 110) {
        s.spawn = (g.t < 4 ? 0.3 : 0.58 - prog * 0.36) * D.fire / g.tune.speed; const n = 1 + Math.floor(prog * 4) + D.foes;
        for (let i = 0; i < Math.max(1, n); i++) { const a = g.rnd(TAU), k = g.t > 32 && g.rnd() < 0.16 ? 2 : g.t > 14 && g.rnd() < 0.35 ? 1 : 0, r = (g.t < 4 ? 430 : 620) / (VIEW[g.cfg.camera] || VIEW.top)[0]; s.es.push({ x: s.x + Math.cos(a) * r, y: s.y + Math.sin(a) * r * 0.8, k, hp: [2, 2, 9][k] * (1 + prog * 1.6), v: [72, 112, 52][k] * (1 + prog * 0.35) * D.pace, ph: g.rnd(TAU), hit: 0 }); }
      }
      if (prog > 0.57 && !g.bossDone) { g.bossDone = true; const hp = g.tune.bossHp * 1.9 * D.boss; g.boss = { x: s.x, y: s.y - 620, k: 3, boss: 1, hp, max: hp, v: 78 * D.pace, ph: 0, hit: 0, f: 2 }; s.es.push(g.boss); g.shake = 0.7; g.pop(s.x, s.y - 120, g.words.bossIn, '#FF6B6B', 46); g.beep(90, 0.7, 'sawtooth', 45, 0.1); }
      const cell = new Map(); s.es.forEach((e) => { const k = Math.round(e.x / 60) + ',' + Math.round(e.y / 60); if (!cell.has(k)) cell.set(k, []); cell.get(k).push(e); });
      s.es.forEach((e) => {
        const ax = s.x - e.x, ay = s.y - e.y, d = Math.hypot(ax, ay) || 1; e.x += ax / d * e.v * dt; e.y += ay / d * e.v * dt; e.ph += dt; e.hit -= dt; e.oc = (e.oc || 0) - dt; if (!e.boss && d > 1300) { e.x = s.x + ax * 0.8; e.y = s.y + ay * 0.8; }
        const c = cell.get(Math.round(e.x / 60) + ',' + Math.round(e.y / 60)) || []; for (let i = 0; i < Math.min(4, c.length); i++) { const q = c[i]; if (q === e || e.boss) continue; const x = e.x - q.x, y = e.y - q.y, m = Math.hypot(x, y) || 1; if (m < 46) { e.x += x / m * 40 * dt; e.y += y / m * 40 * dt; } }
        if (d < (e.boss ? 86 : 40)) g.hurt(s.x, s.y);
        if (e.boss) { e.f -= dt; if (e.f < 0) { e.f = 2.6 * D.fire; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + e.ph; s.shots.push({ x: e.x, y: e.y - 40, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, l: 5, r: 0 }); } } }
      });
      s.shots = s.shots.filter((q) => { q.x += q.vx * dt; q.y += q.vy * dt; q.r += dt * 5; q.l -= dt; if (Math.hypot(q.x - s.x, q.y - s.y + 20) < 32) { g.hurt(s.x, s.y); return false; } return q.l > 0; });
      const L = s.lv, rate = 1 + (L.rate || 0) * 0.22, tick = (k, sec) => { s.cd[k] = (s.cd[k] || 0) - dt * rate; if (L[k] && s.cd[k] <= 0) { s.cd[k] = sec; return true; } return false; };
      if (tick('bolt', 0.42)) { near(g, L.bolt).forEach((e) => { const a = Math.atan2(e.y - s.y, e.x - s.x); s.bolts.push({ x: s.x, y: s.y, vx: Math.cos(a) * 640, vy: Math.sin(a) * 640, l: 1.3 }); }); g.beep(880, 0.05, 'square', 430, 0.018); g.run('onFire'); }
      s.bolts = s.bolts.filter((b) => { b.x += b.vx * dt; b.y += b.vy * dt; b.l -= dt; const e = s.es.find((q) => !q.dead && Math.hypot(q.x - b.x, q.y - b.y) < (q.boss ? 90 : 38)); if (e) { hit(g, e, 2, 10); return false; } return b.l > 0; });
      if (L.orbit) { s.turn += dt * 3.4; const n = 1 + L.orbit, r = 105 + L.orbit * 9; for (let i = 0; i < n; i++) { const a = s.turn + i / n * TAU, x = s.x + Math.cos(a) * r, y = s.y + Math.sin(a) * r; s.es.forEach((e) => { if (e.oc <= 0 && Math.hypot(e.x - x, e.y - y) < (e.boss ? 100 : 46)) { e.oc = 0.32; hit(g, e, 2, 18); } }); } }
      if (tick('nova', 3)) { const r = 140 + L.nova * 30; ring(g, s.x, s.y, r, g.world.accent); g.beep(160, 0.2, 'sine', 60, 0.07); s.es.forEach((e) => { if (Math.hypot(e.x - s.x, e.y - s.y) < r) hit(g, e, 2 + L.nova, 70); }); }
      if (tick('chain', 1.7)) { s.zap = near(g, 24).sort(() => g.rnd() - 0.5).slice(0, 1 + L.chain).map((e) => ({ x: e.x, y: e.y, e })); s.zapT = 0.16; s.zap.forEach((z) => hit(g, z.e, 4)); if (s.zap.length) g.beep(1200, 0.1, 'sawtooth', 200, 0.03); } s.zapT = (s.zapT || 0) - dt;
      if (tick('mine', 1.5)) s.mines.push({ x: s.x, y: s.y, l: 7 });
      s.mines = s.mines.filter((m) => { m.l -= dt; if (!s.es.some((e) => Math.hypot(e.x - m.x, e.y - m.y) < 56)) return m.l > 0; const r = 105 + L.mine * 14; ring(g, m.x, m.y, r, '#FF9F43'); g.burst(m.x, m.y, 16, ['#FF9F43', '#FFFFFF']); s.es.forEach((e) => { if (Math.hypot(e.x - m.x, e.y - m.y) < r) hit(g, e, 3 + L.mine, 30); }); return false; });
      const pull = 95 + (L.magnet || 0) * 60; s.gems = s.gems.filter((q) => { const x = s.x - q.x, y = s.y - q.y, d = Math.hypot(x, y) || 1; if (d < pull || q.go) { q.go = 1; q.x += x / d * 520 * dt; q.y += y / d * 520 * dt; } if (d < 26) { s.xp += q.v; g.beep(760, 0.04, 'triangle', 1100, 0.02); return false; } return d < 1500; });
      s.food = s.food.filter((q) => { if (Math.hypot(q.x - s.x, q.y - s.y) < 50) { g.lives = Math.min(g.tune.lives, g.lives + 1); g.pop(s.x, s.y, g.words.power, '#FFD43B', 36); g.run('onItem', q); return false; } return true; });
      s.es = s.es.filter((e) => !e.dead);
      if (s.xp >= s.need) { s.xp -= s.need; s.need = Math.round(s.need * 1.32 + 2); s.level++; g.level = s.level; const all = Object.keys(UP).filter((k) => (k !== 'heal' || g.lives < g.tune.lives) && (s.lv[k] || 0) < 7); s.cards = []; while (s.cards.length < 3 && all.length) s.cards.push(all.splice(Math.floor(g.rnd(all.length)), 1)[0]); while (s.cards.length < 3) s.cards.push('power'); s.wait = 0; s.sel = 1; K.mouse = 0; g.run('onLevel', s.level); }
    },
    draw(g, c, P) {
      const s = g.s, v = VIEW[g.cfg.camera] || VIEW.top, T = 150, nx = Math.ceil(520 / T / v[0]) + 1, ny = Math.ceil(330 / T / v[0] / v[1]) + 1, ix = Math.round(s.x / T), iy = Math.round(s.y / T), G = g.world.ground, w = T * v[0] + 1, h = T * v[0] * v[1] + 1, put = [], size = v[0] * 0.95, [ox, oy] = p(g, 0, 0), real = g.fill(c, 'side', -60, -60, W + 120, H + 120, size, ox % (2048 * size), oy % (1024 * size));
      for (let i = ix - nx; i <= ix + nx; i++) for (let j = iy - ny; j <= iy + ny; j++) {
        const [x, y] = p(g, i * T, j * T), r = hash(i, j), big = hash(Math.floor(i / 3), Math.floor(j / 3) + 50) > 0.62; if (!real) { c.fillStyle = (big ? P.grass : P.path)[(i + j) & 1]; c.fillRect(x - w / 2, y - h / 2, w, h); }
        for (let k = 0; k < (real ? 0 : 3); k++) { const a = x + (hash(i * 3 + k, j) - 0.5) * w, b = y + (hash(i, j * 3 + k) - 0.5) * h; if (G === 'water' || G === 'ice' || G === 'lava') { c.strokeStyle = G === 'lava' ? 'rgba(255,190,70,.6)' : 'rgba(255,255,255,.45)'; c.lineWidth = 3; c.beginPath(); c.moveTo(a - 16, b); c.quadraticCurveTo(a, b - 7 * Math.sin(g.clock * 2 + i + k), a + 16, b); c.stroke(); } else if (k === 0 && r > 0.8) { c.fillStyle = ['#FF8FB3', '#FFE066', '#FFFFFF'][Math.floor(r * 90) % 3]; c.beginPath(); c.arc(a, b, 5, 0, TAU); c.fill(); } else { c.fillStyle = 'rgba(0,0,0,.1)'; c.beginPath(); c.ellipse(a, b, 9 * v[0], 4 * v[0], 0, 0, TAU); c.fill(); } }
        if (r < 0.055 && Math.abs(i) + Math.abs(j) > 1) put.push([y, () => g.spr(c, r < 0.03 ? 'tree' : 'lamp', x, y, 230 * v[0], r < 0.03 ? { a: P.leaf[(i + j) & 1], b: P.trunk } : {})]);
      }
      g.gray(c); const at = (q) => p(g, q.x, q.y), on = (x, y) => x > -90 && x < W + 90 && y > -40 && y < H + 160;
      s.gems.forEach((q) => { const [x, y, z] = at(q); if (on(x, y)) { c.fillStyle = q.v > 1 ? '#FF8FD0' : g.world.accent; c.strokeStyle = 'rgba(20,16,40,.8)'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(x, y - 13 * z); c.lineTo(x + 9 * z, y); c.lineTo(x, y + 13 * z); c.lineTo(x - 9 * z, y); c.closePath(); c.fill(); c.stroke(); } });
      s.mines.forEach((q) => { const [x, y, z] = at(q); c.fillStyle = '#3B3F5C'; c.beginPath(); c.arc(x, y, 14 * z, 0, TAU); c.fill(); c.fillStyle = Math.floor(g.clock * 6) % 2 ? '#FF4B4B' : '#FFD43B'; c.beginPath(); c.arc(x, y, 6 * z, 0, TAU); c.fill(); });
      s.food.forEach((q) => { const [x, y, z] = at(q); put.push([y, () => g.spr(c, 'coffee', x, y, 90 * z)]); });
      s.es.forEach((e) => { const [x, y, z] = at(e); if (on(x, y)) put.push([y, () => g.spr(c, 'prof', x, y + 24 * z, (e.boss ? 300 : [108, 96, 150][e.k]) * z, { a: e.boss, b: ['', 'enemy2', 'enemy3'][e.k], f: Math.floor(e.ph * 5) % 2, hit: e.hit > 0, rot: Math.sin(e.ph * 7) * 0.08, flip: e.x > s.x })]); });
      const [px, py, z] = p(g, s.x, s.y); if (g.cfg.quality === 'high') g.glow(c, px, py - 40 * z, 150 * z, '#FFF3C4', 0.28);
      if (!(g.safe > 0 && Math.floor(g.safe * 14) % 2)) put.push([py, () => g.spr(c, 'studentSide', px, py + 24 * z, 128 * z, { f: s.mv ? Math.floor(g.clock * 9) % 2 : 0, flip: s.face < 0, squash: s.mv ? Math.sin(g.clock * 18) * 0.04 : 0 })]);
      put.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());
      s.bolts.forEach((b) => { const [x, y] = at(b); g.spr(c, 'pencil', x, y + 10, 62 * z, { rot: Math.atan2(b.vy * v[1], b.vx) + Math.PI / 2, shadow: 0 }); });
      if (s.lv.orbit) for (let i = 0, n = 1 + s.lv.orbit, r = 105 + s.lv.orbit * 9; i < n; i++) { const a = s.turn + i / n * TAU, [x, y] = p(g, s.x + Math.cos(a) * r, s.y + Math.sin(a) * r); g.spr(c, 'pencil', x, y + 20 * z, 84 * z, { rot: a + Math.PI, shadow: 0 }); }
      s.shots.forEach((q) => { const [x, y] = at(q); g.spr(c, 'paper', x, y + 20 * z, 74 * z, { rot: q.r }); });
      if (s.zapT > 0) s.zap.forEach((q) => { const [x, y] = at(q); [[9, g.world.accent], [3, '#FFFFFF']].forEach(([w2, col]) => { c.strokeStyle = col; c.lineWidth = w2; c.beginPath(); c.moveTo(x + 40, -10); for (let i = 1; i < 6; i++) c.lineTo(x + 40 - i * 7 + (hash(i, Math.floor(g.clock * 30)) - 0.5) * 46, -10 + (y + 10) * i / 6); c.lineTo(x, y); c.stroke(); }); });
    },
    hud(g, c) {
      const s = g.s; g.bar(240, 504, 480, s.xp / s.need, '#5FE1FF', `Lv.${s.level}`); g.text(`처치 ${g.kills}`, 932, 92, 22, '#FFFFFF', 'right');
      if (!s.cards) return; c.fillStyle = 'rgba(20,12,50,.66)'; c.fillRect(0, 0, W, H); g.text('레벨 업! 하나를 고르세요', 480, 116, 40, '#FFD43B', 'center');
      s.cards.forEach((k, i) => { const [x, y, w, h] = card(i), on = s.sel === i, lift = on ? -8 : 0; c.fillStyle = on ? '#FFD43B' : '#FFFFFF'; c.strokeStyle = '#1B1D2E'; c.lineWidth = 5; c.beginPath(); c.roundRect(x, y + lift, w, h, 18); c.fill(); c.stroke(); c.drawImage(g.sprite({ heal: 'coffee', magnet: 'gem', speed: 'studentSide' }[k] || 'pencil'), x + 75, y + lift + 16, 80, 96); g.text(name(g, k), x + w / 2, y + lift + 134, 25, '#FFFFFF', 'center'); g.note(UP[k][1], x + w / 2, y + lift + 168, w - 28, 16, '#1B1D2E'); g.text(`${i + 1}`, x + 22, y + lift + 24, 22, '#FFFFFF', 'center'); g.text(s.lv[k] ? `Lv.${s.lv[k]} → ${s.lv[k] + 1}` : '새로 얻기', x + w / 2, y + lift + 212, 17, '#5FE1FF', 'center'); });
    }
  };
})();
