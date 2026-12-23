const sfx = (() => {
  let a, out, noise, off = false, last = 0; try { off = localStorage.getItem('mute') === '1'; } catch {}
  function open() {
    if (a) { if (a.state === 'suspended') a.resume(); return a; }
    a = new AudioContext(); const len = a.sampleRate, lim = a.createDynamicsCompressor(), room = a.createConvolver(), ir = a.createBuffer(2, len * 1.7, len), wet = a.createGain(); out = a.createGain(); out.gain.value = .55; wet.gain.value = .3;
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 4; }
    noise = a.createBuffer(1, len, len); const n = noise.getChannelData(0); for (let i = 0; i < len; i++) n[i] = Math.random() * 2 - 1;
    room.buffer = ir; out.connect(lim); out.connect(wet).connect(room).connect(lim); lim.connect(a.destination); return a;
  }
  const env = (t, v, d, up = .004) => { const g = a.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + up); g.gain.exponentialRampToValueAtTime(.0001, t + up + d); g.connect(out); return g; };
  const tone = (f, d, v, at = 0, to = f, type = 'sine', up) => { const t = a.currentTime + at, o = a.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + d); o.connect(env(t, v, d, up)); o.start(t); o.stop(t + d + (up || 0) + .05); };
  const air = (type, f, to, d, v, at = 0, up) => { const t = a.currentTime + at, s = a.createBufferSource(), l = a.createBiquadFilter(); s.buffer = noise; s.loop = true; l.type = type; l.Q.value = 1.1; l.frequency.setValueAtTime(f, t); l.frequency.exponentialRampToValueAtTime(to, t + d); s.connect(l).connect(env(t, v, d, up)); s.start(t, Math.random() * .5); s.stop(t + d + (up || 0) + .05); };
  const metal = (f, d, v, at = 0) => [1, 2.76, 5.4].forEach((r, i) => tone(f * r, d / (1 + i * .9), v / (1 + i * 2.1), at));
  const S = {
    hover: () => metal(2350, .05, .02),
    click: () => { air('bandpass', 3400, 1700, .03, .2); tone(230, .07, .22, 0, 110); metal(1180, .16, .085, .006); },
    pick: () => { air('bandpass', 2600, 1100, .045, .24); tone(150, .16, .34, 0, 62); metal(740, .42, .11, .012); metal(1108, .5, .07, .075); },
    start: () => { tone(88, .9, .6, 0, 36); air('lowpass', 1400, 120, .5, .3); metal(392, 1.1, .13, .02); metal(587, 1.2, .1, .1); air('bandpass', 500, 5200, .7, .1, .08, .3); },
    step: () => { tone(120, .2, .22, 0, 70); metal(880, .5, .07); },
    done: () => { tone(70, 1.5, .62, 0, 33); air('lowpass', 2400, 110, .9, .3); [293.7, 370, 440, 587.3, 740].forEach((f, i) => { tone(f, 1.9, .1, i * .07, f, 'triangle', .02); metal(f * 2, 1.1, .042, i * .07); }); [1174.7, 1480, 1760, 2349.3].forEach((f, i) => metal(f, .8, .034, .5 + i * .085)); air('highpass', 5000, 11000, 1.3, .032, .3, .35); },
    close: () => { air('bandpass', 1500, 600, .05, .16); metal(620, .18, .07); },
    fail: () => { tone(196, .28, .3, 0, 185, 'triangle'); tone(147, .5, .32, .15, 131, 'triangle'); }
  };
  S.make = S.start;
  const files = {}, mine = {}, loud = {};
  fetch('/sounds.json').then((r) => (r.ok ? r.json() : [])).then((list) => list.forEach(async (n) => { const b = n.replace(/\.\w+$/, '').toLowerCase(), k = S[b] ? b : /ready/.test(b) ? 'done' : /gold|make/.test(b) ? 'make' : /hover/.test(b) ? 'hover' : /click/.test(b) ? 'click' : ''; if (!k || (b !== k && list.some((x) => x.toLowerCase().startsWith(k + '.')))) return; const f = await (await fetch('/sounds/' + encodeURIComponent(n))).arrayBuffer(); files[k] = f; if (k === 'click' && !files.pick) files.pick = f.slice(0); if (k === 'make' && !files.start) files.start = f.slice(0); })).catch(() => {});
  const sample = (k) => { const s = a.createBufferSource(), g = a.createGain(); s.buffer = mine[k]; g.gain.value = loud[k]; s.connect(g).connect(a.destination); s.start(); };
  const play = (name) => { if (off) return; try { open(); if (mine[name]) return sample(name); if (!files[name]) return S[name](); const f = files[name]; delete files[name]; a.decodeAudioData(f).then((b) => { mine[name] = b; loud[name] = Math.min(6, (name === 'hover' ? .08 : name === 'done' ? .4 : .28) / b.getChannelData(0).reduce((m, v) => Math.max(m, Math.abs(v)), .01)); sample(name); }, () => S[name]()); } catch {} };
  const HIT = 'button, a.btn, a.hint, a.logo, summary, label.check, .status a';
  addEventListener('click', (e) => { const b = e.target.closest?.(HIT); if (!b || b.disabled || b.matches('#go, #sound') || (b.matches('label') && e.target.matches('input'))) return; play(b.matches('#send, #finish, #repaint, #single, #coverFile, #download, #publish') ? 'make' : b.matches('.mini') ? 'pick' : 'click'); }, true);
  addEventListener('pointerover', (e) => { if (!a || e.pointerType !== 'mouse') return; const b = e.target.closest?.(HIT); if (!b || b.disabled || b.contains(e.relatedTarget) || performance.now() - last < 45) return; last = performance.now(); play('hover'); });
  const nav = document.querySelector('header nav'), b = document.createElement('button'), draw = () => { b.setAttribute('aria-pressed', !off); b.setAttribute('aria-label', off ? '소리 켜기' : '소리 끄기'); b.innerHTML = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/>${off ? '<path d="M16 9.5l5 5M21 9.5l-5 5"/>' : '<path d="M15.5 9.2a4 4 0 0 1 0 5.6M18.3 6.6a7.6 7.6 0 0 1 0 10.8"/>'}</svg>`; };
  b.id = 'sound'; b.type = 'button'; b.onclick = () => { off = !off; try { localStorage.setItem('mute', off ? '1' : '0'); } catch {} draw(); play('click'); }; draw(); nav.append(b);
  return { play, S, test: (ctx) => { a = ctx; const n = ctx.sampleRate; out = ctx.createGain(); out.gain.value = .55; out.connect(ctx.destination); noise = ctx.createBuffer(1, n, n); const d = noise.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } };
})();
