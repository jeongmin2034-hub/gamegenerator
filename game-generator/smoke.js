import vm from 'node:vm';

const PRELUDE = `
  var warns = [];
  var console = { log() {}, error() {}, warn: (...a) => warns.push(a.map((x) => (x && x.message) || String(x)).join(' ')) };
  var fakeCtx = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : k === 'measureText' ? () => ({ width: 100 }) : /Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : () => undefined, set: (t, k, v) => { t[k] = v; return true; } });
  var fakeCanvas = () => { const c = { width: 0, height: 0, style: {}, addEventListener() {}, removeEventListener() {}, focus() {}, getBoundingClientRect: () => ({ left: 0, top: 0, width: 960, height: 540 }) }; const x = fakeCtx(); c.getContext = () => x; return c; };
  var window = globalThis, document = { createElement: fakeCanvas, fonts: { ready: { then() {} } }, documentElement: { hasAttribute: () => false } };
  var matchMedia = () => ({ matches: false, addEventListener() {} });
  var IntersectionObserver = class { observe() {} disconnect() {} };
  var Path2D = class {}, Image = class {};
  var clock = 0, performance = { now: () => (clock += 1) };
  var requestAnimationFrame = () => 1, cancelAnimationFrame = () => {}, setTimeout = () => 1, clearTimeout = () => {};
`;
const RUN = `(() => {
  const g = HanGame.create(fakeCanvas(), { ...config, mode: 'play', hooks });
  g.beep = () => {};
  g.start();
  for (let i = 0; i < 3900; i++) {
    g.keys = { Space: 1 }; g.keys[Math.floor(i / 40) % 2 ? 'ArrowLeft' : 'ArrowRight'] = 1;
    if (g.mod) { const r = (i * 7919) % 97; if (i % 9 === 0) { g.tap = { [['Space', 'mouse', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyX', 'KeyZ', 'Digit1', 'Enter'][r % 10]]: 1 }; g.mx = (r * 131) % 960; g.my = (r * 57) % 540; g.moved = 1; } g.keys.mouse = r % 5 === 0; g.keys[['ArrowUp', 'ArrowDown', 'KeyW', 'KeyX'][r % 4]] = 1; if (g.over) g.start(); }
    if (g.lives < 2) g.lives = 2;
    g.step(1 / 60);
    if (i % 15 === 0) g.draw();
    if (![g.px, g.score, g.t].every(Number.isFinite)) throw new Error('px, score, t 중 하나가 숫자가 아니게 됨 (' + g.t + '초)');
  }
  if (g.t < 5 && !g.mod) throw new Error('게임 시간이 흐르지 않음');
  g.draw();
  { const d = HanGame.create(fakeCanvas(), { ...config, mode: 'demo', hud: true, at: 20 }); if (d.mod) for (let i = 0; i < 1800; i++) { d.step(1 / 30); if (i % 20 === 0) d.draw(); } d.draw(); }
  HanGame.poster(fakeCanvas(), config);
  return JSON.stringify(warns);
})()`;

let input = '';
for await (const chunk of process.stdin) input += chunk;
const { engine, config, hooks } = JSON.parse(input);
const problems = [];
try {
  const box = vm.createContext({});
  vm.runInContext(PRELUDE, box);
  vm.runInContext(engine, box, { filename: 'engine.js', timeout: 5000 });
  vm.runInContext(`var config = ${JSON.stringify(config)}; var hooks = {};`, box);
  if (hooks) vm.runInContext(`hooks = (${hooks});`, box, { filename: 'hooks.js', timeout: 2000 });
  for (const w of JSON.parse(vm.runInContext(RUN, box, { timeout: 12000 }))) problems.push(`hooks 실행 오류: ${w}`);
} catch (e) {
  const where = String(e.stack || '').match(/(engine|hooks)\.js:(\d+)/);
  problems.push(`실행 오류: ${e.message}${where ? ` (${where[1]}.js ${where[2]}번째 줄)` : ''}`);
}
process.stdout.write(JSON.stringify(problems));
