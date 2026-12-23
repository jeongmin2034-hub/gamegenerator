const fx = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), STEPS = ['구상', '그림', '검사', '완성'];
  let box, stage = 0, back;
  const ring = `<svg class="fx-rings" viewBox="0 0 400 400" aria-hidden="true"><defs><linearGradient id="fxg" x2="1" y2="1"><stop stop-color="#FFF3C9"/><stop offset=".5" stop-color="#A58A50"/><stop offset="1" stop-color="#F0DDA6"/></linearGradient></defs>
<circle class="fx-t" cx="200" cy="200" r="188" fill="none" stroke="#C9AC6B" stroke-opacity=".55" stroke-width="7" stroke-dasharray="1.5 18.19"/>
<g class="fx-a"><circle cx="200" cy="200" r="172" fill="none" stroke="#C9AC6B" stroke-opacity=".28"/><path d="M200 28a172 172 0 0 1 149 86" fill="none" stroke="url(#fxg)" stroke-width="4" stroke-linecap="round"/><path d="M200 372a172 172 0 0 1-149-86" fill="none" stroke="url(#fxg)" stroke-width="4" stroke-linecap="round"/><path d="M200 18l10 10-10 10-10-10zM200 362l10 10-10 10-10-10z" fill="#F6E7B8"/></g>
<g class="fx-b"><circle cx="200" cy="200" r="148" fill="none" stroke="#6FD6DF" stroke-opacity=".7" stroke-width="2" stroke-dasharray="130 25"/></g></svg>`;
  function build() {
    if (box) box.remove(); back = document.activeElement;
    box = document.createElement('div'); box.className = 'fx'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'fxTitle');
    box.innerHTML = `<canvas class="fx-dust" aria-hidden="true"></canvas><div class="fx-core"><div class="fx-seal"><span class="fx-ray" aria-hidden="true"></span>${ring}<span class="fx-disc"><img alt=""></span></div><h2 id="fxTitle"></h2><p class="fx-msg" aria-live="polite"></p><ol class="fx-steps">${STEPS.map((s) => `<li>${s}</li>`).join('')}</ol><div class="fx-row"></div></div>`;
    document.body.append(box); addEventListener('keydown', esc);
  }
  const $1 = (q) => box.querySelector(q);
  const esc = (e) => { if (e.key === 'Escape') { sfx.play('close'); close(); } };
  function close() { if (!box) return; const old = box; box = null; removeEventListener('keydown', esc); old.classList.add('out'); setTimeout(() => old.remove(), calm.matches ? 0 : 380); if (back && back.isConnected) back.focus({ preventScroll: true }); }
  const button = (text, cls, act) => { const b = document.createElement(typeof act === 'string' ? 'a' : 'button'); b.className = 'btn ' + cls; b.textContent = text; if (typeof act === 'string') { b.href = act; b.target = '_blank'; b.rel = 'noopener'; b.onclick = close; } else { b.type = 'button'; b.onclick = act; } return b; };
  const mark = (n) => box.querySelectorAll('.fx-steps li').forEach((li, i) => { li.className = i < n ? 'past' : i === n ? 'now' : ''; });
  function start(title, icon) { sfx.play('start'); stage = 0; build(); $1('h2').textContent = title; $1('img').src = icon; $1('.fx-msg').textContent = 'AI를 부르는 중'; mark(0); const b = button('화면 닫고 기다리기', 'plain', close); $1('.fx-row').append(b); b.focus({ preventScroll: true }); }
  function update(message) { stage = Math.max(stage, /그림|그리는|힉스필드/.test(message) ? 1 : /확인|고치|엔진/.test(message) ? 2 : 0); if (!box || box.classList.contains('fin')) return; $1('.fx-msg').textContent = message; if ($1('.now') !== box.querySelectorAll('.fx-steps li')[stage]) sfx.play('step'); mark(stage); }
  function dust() {
    if (calm.matches) return; const c = $1('canvas'), g = c.getContext('2d'), w = c.width = innerWidth, h = c.height = innerHeight, r = $1('.fx-seal').getBoundingClientRect(), x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, own = box, t0 = performance.now();
    const bits = Array.from({ length: 120 }, () => { const a = Math.random() * 6.283, v = 140 + Math.random() * 620; return { a, v, s: 2 + Math.random() * 6, spin: Math.random() * 6, col: ['#FFF3C9', '#C9AC6B', '#F0DDA6', '#6FD6DF'][Math.random() * 4 | 0], life: 1.3 + Math.random() * 1.3 }; });
    const step = (now) => { const t = (now - t0) / 1000; g.clearRect(0, 0, w, h); if (box !== own || t > 2.7) return; for (const b of bits) { if (t > b.life) continue; const d = b.v * (1 - Math.exp(-2.6 * t)) / 1.5 + r.width * .3, k = 1 - t / b.life; g.save(); g.translate(x0 + Math.cos(b.a) * d, y0 + Math.sin(b.a) * d + 60 * t * t); g.rotate(b.spin + t * 2); g.scale(1, .45 + .55 * Math.abs(Math.sin(t * 5 + b.spin))); g.globalAlpha = Math.min(1, k * 1.7); g.fillStyle = b.col; g.beginPath(); g.moveTo(0, -b.s); g.lineTo(b.s * .7, 0); g.lineTo(0, b.s); g.lineTo(-b.s * .7, 0); g.fill(); g.restore(); } requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function done({ title, text, icon, actions, steps = true }) {
    if (!box) build(); box.classList.add('fin'); if (icon) $1('img').src = icon; $1('h2').textContent = title; $1('.fx-msg').textContent = text; if (steps) mark(4); else $1('.fx-steps').remove();
    const list = actions.map(([t, cls, act]) => button(t, cls, act === 'close' ? close : act)); $1('.fx-row').replaceChildren(...list); list[0].focus({ preventScroll: true }); dust(); sfx.play('done');
  }
  return { start, update, done, close };
})();
