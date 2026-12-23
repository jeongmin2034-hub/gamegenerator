// 자유 장르 미리보기에 쓰는 예시 게임(벽돌깨기)
if (!HanGame.modes.free) HanGame.modes.free = ({
  time: 90, scale: 1.2, keys: [['← → · 마우스', '움직이기'], ['스페이스', '공 쏘기']],
  init(g) { const b = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) b.push({ x: 92 + c * 86, y: 120 + r * 38, k: r % 4, hp: r === 0 ? 2 : 1 }); g.s = { x: 480, b, ball: { x: 480, y: 430, vx: 0, vy: 0 } }; },
  step(g, dt) {
    const s = g.s, q = s.ball, K = g.keys, k = HanGame.kit; let d = (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0); if (g.moved) s.x = g.mx; if (g.auto) d = k.clamp((q.x - s.x) / 20, -1, 1); s.x = k.clamp(s.x + d * 620 * dt, 80, 880);
    if (!q.vy) { q.x = s.x; q.y = 440; if (g.tap.Space || g.tap.mouse || g.auto) { q.vx = g.rnd(-180, 180); q.vy = -430 * g.hard.pace; g.beep(500, 0.1, 'triangle', 900, 0.06); } return; }
    q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < 20 || q.x > 940) { q.vx = Math.abs(q.vx) * (q.x < 20 ? 1 : -1); } if (q.y < 90) q.vy = Math.abs(q.vy);
    if (q.vy > 0 && q.y > 448 && q.y < 480 && Math.abs(q.x - s.x) < 84) { q.vy = -Math.abs(q.vy) * 1.02; q.vx = (q.x - s.x) * 5; g.combo = 0; g.beep(320, 0.07, 'triangle', 500, 0.05); }
    if (q.y > 560) { g.safe = 0; g.hurt(q.x, 500); q.vy = 0; }
    const h = s.b.find((o) => Math.abs(o.x - q.x) < 52 && Math.abs(o.y - q.y) < 27); if (h) { h.hp--; q.vy *= -1; g.shake = 0.2; g.burst(h.x, h.y, 14, ['#FFD43B', '#FF5A5F', '#FFFFFF']); g.add(80, h.x, h.y); if (h.hp <= 0) s.b.splice(s.b.indexOf(h), 1); g.beep(600 + g.combo * 30, 0.08, 'square', 300, 0.04); }
    if (!s.b.length) { g.score += 3000; if (g.auto) g.mod.init(g); else g.finish(); }
  },
  draw(g, c, P) {
    const s = g.s; g.backdrop(c, P, 380, g.clock * 10); c.fillStyle = P.path[0]; c.fillRect(-40, 380, 1040, 220); g.gray(c);
    s.b.forEach((o) => { c.fillStyle = ['#FF5A5F', '#FFD43B', '#5BD66B', '#4DB6FF'][o.k]; c.strokeStyle = '#1B1D2E'; c.lineWidth = 4; c.beginPath(); c.roundRect(o.x - 39, o.y - 15, 78, 30, 8); c.fill(); c.stroke(); });
    c.fillStyle = g.world.accent; c.beginPath(); c.roundRect(s.x - 78, 456, 156, 20, 10); c.fill(); c.stroke(); g.spr(c, 'studentSide', s.x, 540, 80); g.glow(c, s.ball.x, s.ball.y, 60, g.world.accent, 0.7); g.spr(c, 'pencil', s.ball.x, s.ball.y + 22, 46, { shadow: 0, rot: g.clock * 8 });
  },
  hud(g) { g.text('남은 벽돌 ' + g.s.b.length, 28, 120, 22); }
});
