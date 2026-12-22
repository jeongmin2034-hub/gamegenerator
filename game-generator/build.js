import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const dir = new URL('templates/', import.meta.url);
const read = (name) => fs.readFileSync(new URL(name, dir), 'utf8');

export const ART = ['player', 'enemy', 'boss', 'threat', 'bullet', 'item', 'scenery', 'propA', 'propB'];
const WORDS = ['boss', 'bossIn', 'bossDown', 'hurt', 'power', 'win', 'lose', 'again'];
const TUNE = { lives: [1, 5], time: [20, 60], speed: [0.7, 1.5], bossHp: [15, 90] };
const PALETTE = { sky: 2, hill: 1, wall: 3, roof: 1, win: 1, grass: 2, path: 2, road: 2, edge: 1, leaf: 2, trunk: 1, fog: 1 };
const HEX = /^#[0-9a-f]{6}$/i;
const text = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

export function parse(reply) {
  const block = [...reply.matchAll(/```(?:json)?\s*([\s\S]*?)```/g)].map((m) => m[1]).find((b) => b.trim().startsWith('{'));
  const raw = block || reply.slice(reply.indexOf('{'), reply.lastIndexOf('}') + 1);
  return JSON.parse(raw);
}

export function cleanSvg(svg) {
  if (typeof svg !== 'string') return '';
  const s = svg.trim();
  if (!/^<svg[\s>]/i.test(s) || !/<\/svg>$/i.test(s) || s.length > 30000) return '';
  if (/<script|<foreignObject|\son\w+\s*=|javascript:|(?:href|src)\s*=\s*["'](?!#)|url\(\s*["']?(?!#)/i.test(s)) return '';
  return /xmlns=/.test(s) ? s : s.replace(/^<svg/i, '<svg xmlns="http://www.w3.org/2000/svg"');
}

export function merge(old, next, full) {
  const out = structuredClone(old), problems = [];
  if (text(next.title, 40)) out.title = text(next.title, 40);
  if (text(next.tagline, 80)) out.tagline = text(next.tagline, 80);
  out.art = { ...out.art };
  for (const k of ART) {
    if (next.art?.[k] === undefined) { if (full) problems.push(`art.${k}가 없음`); continue; }
    const svg = cleanSvg(next.art[k]);
    if (svg) out.art[k] = svg; else problems.push(`art.${k}가 올바른 SVG가 아님`);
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
  if (Array.isArray(next.features) && next.features.length >= 3) out.features = next.features.slice(0, 3).map((f) => ({ title: text(f.title, 30), desc: text(f.desc, 80) }));
  if (Array.isArray(next.characters) && next.characters.length >= 3) out.characters = next.characters.slice(0, 3).map((c, i) => ({ art: ['player', 'enemy', 'boss'].includes(c.art) ? c.art : ['player', 'enemy', 'boss'][i], name: text(c.name, 20), desc: text(c.desc, 40) }));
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
function fill(name, config) {
  const { hooks = '', ...data } = config;
  const values = {
    TITLE: esc(config.title), TAGLINE: esc(config.tagline), ENGINE: read('engine.js'), CONFIG: safe(data),
    HOOKS: hooks ? `window.HOOKS = (${hooks.replace(/<\/script/gi, '<\\/script').replace(/<!--/g, '<\\!--')});` : ''
  };
  return read(name).replace(/__([A-Z]+)__/g, (m, k) => (k in values ? values[k] : m));
}

export function buildGame(folder, config) {
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'config.json'), JSON.stringify(config, null, 2));
  fs.writeFileSync(path.join(folder, 'game.html'), fill('game.html', config));
}

export function buildFinal(folder, config) {
  buildGame(folder, config);
  fs.writeFileSync(path.join(folder, 'intro.html'), fill('intro.html', config));
}
