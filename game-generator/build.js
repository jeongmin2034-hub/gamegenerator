import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { theme } from './theme.js';

const dir = new URL('templates/', import.meta.url);
const read = (name) => fs.readFileSync(new URL(name, dir), 'utf8');

export const ART = ['player', 'enemy', 'boss', 'threat', 'bullet', 'item', 'scenery', 'propA', 'propB'];
const EXTRA = ['bullet2', 'bullet3', 'bullet4', 'enemy2', 'enemy3', 'gem', 'sky', 'hand', 'player2', 'enemyb', 'enemy2b', 'boss2', 'tile1', 'tile2', 'tile3', 'tile4', 'tile5', 'tile6', 'suspect1', 'suspect2', 'suspect3', 'suspect4', 'room', 'extra1', 'extra2', 'extra3', 'extra4', 'backdrop', 'floor', 'side', 'wall', 'soil'];
const LIST = {
  time: ['day', 'dawn', 'sunset', 'night', 'space', 'underwater', 'cave', 'toxic', 'storm'],
  ground: ['stone', 'road', 'tiles', 'wood', 'sand', 'snow', 'ice', 'water', 'lava', 'metal', 'cloud', 'carpet', 'neon', 'grass'],
  weather: ['none', 'rain', 'snow', 'petals', 'leaves', 'embers', 'bubbles', 'dust', 'confetti', 'fog'],
  mode: ['shoot', 'dodge', 'collect'], move: ['lane', 'free'], weapon: ['bullet', 'laser', 'homing', 'wave', 'boomerang', 'bomb'], action: ['none', 'jump', 'dash', 'shield'],
  enemyMove: ['sway', 'zigzag', 'circle', 'charge', 'teleport', 'hover'], attack: ['aim', 'spread', 'spiral', 'wall', 'rain', 'bounce', 'fast']
};
export const STYLES = ['cartoon', 'pixel', 'retro', 'neon', 'watercolor', 'paper', 'comic', 'noir', 'clay', 'doodle'];
const GUN = { count: 3, power: 5, rate: 1, size: 1, speed: 1, spread: 0.2, pierce: 3 };
const WORDS = ['boss', 'bossIn', 'bossDown', 'hurt', 'power', 'win', 'lose', 'again'];
const TUNE = { lives: [1, 5], time: [20, 300], speed: [0.7, 1.5], bossHp: [15, 90] };
const PALETTE = { sky: 2, hill: 1, wall: 3, roof: 1, win: 1, grass: 2, path: 2, road: 2, edge: 1, leaf: 2, trunk: 1, fog: 1 };
const HEX = /^#[0-9a-f]{6}$/i;
const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function parse(reply) {
  const block = [...reply.matchAll(/```(?:json)?\s*([\s\S]*?)```/g)].map((m) => m[1]).find((b) => b.trim().startsWith('{'));
  const raw = block || reply.slice(reply.indexOf('{'), reply.lastIndexOf('}') + 1);
  const data = JSON.parse(raw), js = [...reply.matchAll(/```(?:js|javascript)\b\s*([\s\S]*?)```/g)].map((m) => m[1]).pop();
  if (js) data.code = js;
  return data;
}

export function cleanSvg(svg) {
  if (typeof svg !== 'string') return '';
  const s = svg.trim();
  if (!/^<svg[\s>]/i.test(s) || !/<\/svg>$/i.test(s) || s.length > 30000) return '';
  if (/<script|<foreignObject|\son\w+\s*=|javascript:|(?:href|src)\s*=\s*["'](?!#)|url\(\s*["']?(?!#)/i.test(s)) return '';
  return /xmlns=/.test(s) ? s : s.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
}

function choose(from, keys, problems, where) {
  const out = {};
  for (const [key, list, many] of keys) {
    if (from?.[key] === undefined) continue;
    const v = [].concat(from[key]).filter((x) => LIST[list].includes(x));
    if (v.length) out[key] = many ? v.slice(0, 5) : v[0]; else problems.push(`${where}.${key} 값이 목록에 없음: ${JSON.stringify(from[key]).slice(0, 60)}`);
  }
  return out;
}
const worldOf = (v, problems) => { const out = choose(v, [['time', 'time'], ['ground', 'ground'], ['weather', 'weather']], problems, 'world'); if (HEX.test(v?.accent)) out.accent = v.accent; return out; };
const playOf = (v, problems) => { const out = choose(v, [['mode', 'mode'], ['move', 'move'], ['weapon', 'weapon'], ['action', 'action'], ['enemyMove', 'enemyMove', 1], ['attack', 'attack', 1], ['bossAttack', 'attack', 1]], problems, 'play'), n = Number(v?.enemies); if (v?.enemies !== undefined && Number.isFinite(n)) out.enemies = Math.min(2, Math.max(0.5, n)); return out; };

const SKIP = { puzzle: ['propA', 'propB', 'item'], mystery: ['enemy', 'boss', 'threat', 'bullet', 'item', 'propA', 'propB'], rhythm: ['enemy', 'threat', 'bullet', 'item', 'propA', 'propB'], fighting: ['item'], platformer: ['bullet'], free: ART.filter((k) => k !== 'player') };
export function merge(old, next, full, words) {
  const out = structuredClone(old), problems = [];
  if (words) out.looks = { ...out.looks };
  const cleanArt = (v, k) => { if (!words || /^\s*<svg/i.test(v)) return cleanSvg(v); const t = text(v, 700); if (t.length < 8) return ''; out.looks[k] = t; return out.art[k] || 'todo'; };
  if (text(next.title, 40)) out.title = text(next.title, 40);
  if (text(next.tagline, 80)) out.tagline = text(next.tagline, 80);
  if (STYLES.includes(next.style)) out.style = next.style;
  if (['low', 'mid', 'high'].includes(next.difficulty)) out.difficulty = next.difficulty;
  out.art = { ...out.art };
  for (const k of ART) {
    if (next.art?.[k] === undefined) { if (full && !(SKIP[out.genre] || []).includes(k) && !(words && k === 'scenery')) problems.push(`art.${k}가 없음`); continue; }
    const svg = cleanArt(next.art[k], k);
    if (svg) out.art[k] = svg; else problems.push(`art.${k}가 올바른 SVG가 아님`);
  }
  for (const k of EXTRA) if (next.art?.[k] !== undefined) { const svg = cleanArt(next.art[k], k); if (svg) out.art[k] = svg; else problems.push(`art.${k}가 올바른 SVG가 아님`); }
  if (next.data && typeof next.data === 'object' && !Array.isArray(next.data)) { const n = problems.length, d = dataOf(out.genre, next.data, problems); if (problems.length === n) out.data = { ...out.data, ...d }; }
  if (typeof next.code === 'string' && out.genre === 'free') { const code = next.code.trim().replace(/;+$/, ''); try { new vm.Script(`(${code})`); if (code.length > 60000) throw new Error('코드가 너무 김'); out.code = code; } catch (e) { problems.push(`게임 코드 실행 오류: 문법: ${e.message}`); } } else if (full && out.genre === 'free') problems.push('게임 코드 실행 오류: ```js 블록이 없음');
  if (next.world) out.world = { ...out.world, ...worldOf(next.world, problems) };
  if (next.play) out.play = { ...out.play, ...playOf(next.play, problems) };
  if (Array.isArray(next.events)) out.events = next.events.slice(0, 6).filter((e) => Number.isFinite(Number(e?.at))).map((e) => ({ at: Math.min(300, Math.max(1, Number(e.at))), say: text(e.say, 24), ...(e.world ? { world: worldOf(e.world, problems) } : {}), ...(e.play ? { play: playOf(e.play, problems) } : {}) })).sort((a, b) => a.at - b.at);
  if (next.levels === null || next.levels === false) out.levels = null;
  else if (next.levels) {
    const L = next.levels, rewards = (Array.isArray(L.rewards) ? L.rewards : []).slice(0, 12).map((r) => {
      const gun = {};
      for (const [k, max] of Object.entries(GUN)) { const v = Number(r.gun?.[k]); if (r.gun?.[k] !== undefined && Number.isFinite(v)) gun[k] = Math.min(max, Math.max(-max, v)); }
      if (EXTRA.includes(r.gun?.art) && out.art[r.gun.art]) gun.art = r.gun.art;
      return { text: text(r.text, 20), gun };
    });
    if (rewards.length) out.levels = { label: text(L.label, 12) || '경험치', need: Math.min(30, Math.max(1, Number(L.need) || 3)), grow: Math.min(2, Math.max(1, Number(L.grow) || 1.25)), rewards };
    else problems.push('levels.rewards가 비어 있음');
  }
  out.words = { ...out.words };
  for (const k of WORDS) if (text(next.words?.[k], 24)) out.words[k] = text(next.words[k], 24);
  out.tune = { ...out.tune };
  for (const [k, [a, b]] of Object.entries(TUNE)) {
    const v = Number(next.tune?.[k]);
    if (next.tune?.[k] !== undefined && Number.isFinite(v)) out.tune[k] = Math.min(b, Math.max(a, k === 'speed' ? v : Math.round(v)));
  }
  out.palette = { ...out.palette };
  for (const [k, n] of Object.entries(PALETTE)) {
    const v = next.palette?.[k];
    if (n === 1 ? HEX.test(v) : Array.isArray(v) && v.length === n && v.every((c) => HEX.test(c))) out.palette[k] = v;
  }
  if (Array.isArray(next.features) && next.features.length >= 3) out.features = next.features.slice(0, 3).map((f) => ({ title: text(f.title, 30), desc: text(f.desc, 200) }));
  if (Array.isArray(next.characters) && next.characters.length >= 3) out.characters = next.characters.slice(0, 3).map((c, i) => ({ art: out.art[c.art] ? c.art : ['player', 'enemy', 'boss'][i], name: text(c.name, 20), desc: text(c.desc, 130) }));
  if (text(next.story, 600)) out.story = text(next.story, 600);
  if (text(next.goal, 220)) out.goal = text(next.goal, 220);
  if (Array.isArray(next.tips) && next.tips.length) out.tips = next.tips.map((t) => text(t, 120)).filter(Boolean).slice(0, 5);
  if (typeof next.hooks === 'string') {
    const code = next.hooks.trim().replace(/;$/, '');
    if (!code) out.hooks = '';
    else {
      try { new vm.Script(`(${code})`); out.hooks = code.slice(0, 12000); } catch (e) { problems.push(`hooks 문법 오류: ${e.message}`); }
    }
  }
  return { config: out, problems };
}

const safe = (v) => JSON.stringify(v).replace(/</g, '\\u003c');
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const MODES = ['survivor', 'fps', 'fighting', 'platformer', 'puzzle', 'rhythm', 'mystery'];
export const baseEngine = (genre) => { const list = genre === 'all' ? MODES : MODES.filter((m) => m === genre); return [read('engine.js'), ...list.map((m) => read(`modes/${m}.js`))].join('\n'); };
export const freeCode = (config) => (config.code ? `HanGame.modes.free = (${config.code});` : '');

function dataOf(genre, d, problems) {
  if (JSON.stringify(d).length > 30000) { problems.push('data가 너무 큼'); return {}; }
  if (genre === 'mystery' && d.case) {
    const k = d.case, bad = (m) => problems.push(`data.case: ${m}`), S = Array.isArray(k.suspects) ? k.suspects : [], C = Array.isArray(k.clues) ? k.clues : [];
    if (S.length < 2 || S.length > 4) bad('suspects는 2~4명');
    if (C.length < 2 || C.length > 5) bad('clues는 2~5개');
    for (const s of S) { if (!s.name || !Array.isArray(s.talks) || !s.talks.length || s.talks.length > 4) bad(`${s.name || '용의자'}의 talks는 1~4개`); else for (const t of s.talks) if (typeof t.q !== 'string' || typeof t.a !== 'string' || (t.need !== undefined && !C[t.need])) bad(`${s.name}의 talks에 q, a가 없거나 need 번호가 틀림`); }
    for (const c of C) if (!c.name || !c.desc || !(c.x >= 0.05 && c.x <= 0.95) || !(c.y >= 0.2 && c.y <= 0.98)) bad(`단서 ${c.name || ''}에 name, desc가 없거나 x(0.05~0.95), y(0.2~0.98)가 범위를 벗어남`);
    if (!S[k.culprit]) bad('culprit 번호가 틀림');
    if (!C[k.proof]) bad('proof 번호가 틀림');
    for (const n of ['intro', 'question', 'truth']) if (typeof k[n] !== 'string') bad(`${n}이 없음`);
  }
  return d;
}

export function patchEngine(source, reply) {
  let out = source.replace(/\r\n/g, '\n');
  const blocks = [...reply.replace(/\r\n/g, '\n').matchAll(/<<<<<<< FIND\n([\s\S]*?)\n=======\n([\s\S]*?)\n?>>>>>>> REPLACE/g)], problems = [];
  if (!blocks.length) problems.push('FIND/REPLACE 블록이 없음');
  for (const [, find, replace] of blocks) {
    const n = find.trim() ? out.split(find).length - 1 : 0;
    if (n === 1) out = out.replace(find, () => replace); else problems.push(`FIND가 엔진에 ${n}번 나옴(정확히 1번이어야 함): ${find.slice(0, 120)}`);
  }
  if (/<\/script/i.test(out)) problems.push('엔진에 </script를 쓸 수 없음');
  return { engine: out, problems };
}

function fill(name, config, engine) {
  const { hooks = '', code = '', looks, painter, ...data } = config, js = (v) => v.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--');
  const look = theme(config), values = {
    STYLE: look.style, GENRE: look.genre, TONE: look.tone, FONT: look.font, VARS: look.vars,
    TITLE: esc(config.title), TAGLINE: esc(config.tagline), ENGINE: engine || baseEngine(config.genre), CONFIG: safe(data),
    HOOKS: js((code ? freeCode(config) + '\n' : '') + (hooks ? `window.HOOKS = (${hooks});` : ''))
  };
  return read(name).replace(/__([A-Z]+)__/g, (m, k) => (k in values ? values[k] : m));
}

export function buildGame(folder, config, engine) {
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'config.json'), JSON.stringify(config, null, 2));
  fs.writeFileSync(path.join(folder, 'game.html'), fill('game.html', config, engine));
  if (engine) fs.writeFileSync(path.join(folder, 'engine.js'), engine);
}

export function buildFinal(folder, config, engine) {
  fs.rmSync(path.join(folder, 'engine.js'), { force: true });
  buildGame(folder, config, engine);
  fs.writeFileSync(path.join(folder, 'intro.html'), pack(fill('intro.html', config, engine), fill('game.html', config, engine)));
}

function pack(page, game) {
  if (page.includes('id="pack"')) return page;
  const add = `<div id="stage" hidden style="position:fixed;inset:0;z-index:9;background:var(--bg, #171A2B)"><iframe title="게임" allow="autoplay; fullscreen" style="width:100%;height:100%;border:0"></iframe><button class="close" type="button" style="top:auto;bottom:12px;opacity:.8">소개로 돌아가기</button></div>
<script type="application/json" id="pack">${safe(game)}</script>
<script>
{
  const stage = document.getElementById('stage'), frame = stage.querySelector('iframe'), rest = [document.querySelector('.hero'), document.querySelector('main')], game = JSON.parse(document.getElementById('pack').textContent);
  document.querySelector('#play').addEventListener('click', (e) => { e.preventDefault(); frame.srcdoc = game; stage.hidden = false; rest.forEach((x) => { x.hidden = true; }); frame.onload = () => frame.focus(); });
  stage.querySelector('button').onclick = () => { frame.srcdoc = ''; stage.hidden = true; rest.forEach((x) => { x.hidden = false; }); };
}
</script>
`, body = page.replace('<a class="btn" href="game.html">', '<a class="btn" id="play" href="#play">'), cut = body.lastIndexOf('</body>');
  return body.slice(0, cut) + add + body.slice(cut);
}

export function singleFile(folder) {
  const at = (n) => path.join(folder, n), has = fs.existsSync(at('trailer.mp4'));
  return pack(fs.readFileSync(at('intro.html'), 'utf8'), fs.readFileSync(at('game.html'), 'utf8')).replace('src="trailer.mp4"', () => (has ? `src="data:video/mp4;base64,${fs.readFileSync(at('trailer.mp4')).toString('base64')}"` : ''));
}
