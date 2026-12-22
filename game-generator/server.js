import './env.js';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Agent } from './agent.js';
import { parse, merge, buildGame, buildFinal } from './build.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, 'output');
const PORT = Number(process.env.PORT || 3000);
const PRACTICE = process.argv.includes('--practice');
const agent = new Agent(PRACTICE
  ? { cmd: process.execPath, args: [path.join(ROOT, 'test', 'fake-kiro.js')], cwd: path.join(OUT, '.work') }
  : { cmd: process.env.KIRO_CMD || 'kiro-cli', args: (process.env.KIRO_ARGS || 'acp').split(/\s+/), cwd: path.join(OUT, '.work') });

const OPTIONS = {
  genre: ['shooting', 'racing'],
  camera: ['back', 'shoulder', 'top', 'quarter', 'side'],
  quality: ['low', 'mid', 'high']
};
const doc = (name) => fs.readFileSync(path.join(ROOT, name), 'utf8');
const jobs = new Map(), sessions = new Map();
let queue = Promise.resolve(), count = 0;

class Bad extends Error {}
const gameDir = (id) => { if (!/^g[0-9a-z]+$/.test(id)) throw new Bad('게임을 찾을 수 없어요.'); return path.join(OUT, id); };
const metaFile = (id) => path.join(gameDir(id), 'meta.json');
const load = (id) => { if (!fs.existsSync(metaFile(id))) throw new Bad('게임을 찾을 수 없어요.'); return JSON.parse(fs.readFileSync(metaFile(id), 'utf8')); };
const save = (meta) => fs.writeFileSync(metaFile(meta.id), JSON.stringify(meta, null, 2));
const configOf = (id, v) => JSON.parse(fs.readFileSync(path.join(gameDir(id), `v${v}`, 'config.json'), 'utf8'));

function job(work) {
  const id = String(++count), state = { status: 'wait', message: '순서를 기다리는 중' };
  jobs.set(id, state);
  queue = queue.then(async () => {
    state.status = 'run';
    try { state.result = await work((m) => { state.message = m; }); state.status = 'done'; }
    catch (e) { state.status = 'fail'; state.message = e.message; }
  });
  return { job: id };
}

const STEPS = [['"player"', '주인공을 그리는 중'], ['"enemy"', '적을 그리는 중'], ['"boss": "<', '보스를 그리는 중'], ['"threat"', '날아올 물건을 그리는 중'], ['"scenery"', '배경을 그리는 중'], ['"words"', '대사를 쓰는 중'], ['"hooks"', '특별 규칙을 만드는 중']];
async function design(session, prompt, base, full, say) {
  const progress = (t) => { const hit = STEPS.filter(([k]) => t.includes(k)).pop(); if (hit) say(hit[1]); };
  let ask = prompt, best;
  for (let i = 0; i < 2; i++) {
    const reply = await agent.ask(session, ask, progress);
    let problems, data = {};
    try { data = parse(reply); const m = merge(best ? best.config : base, data, full && i === 0); best = { config: m.config, data: best ? { ...best.data, ...data } : data }; problems = m.problems; }
    catch { problems = ['JSON 형식이 올바르지 않음']; }
    if (!problems.length) return best;
    if (i === 0) { say('빠진 부분을 다시 만드는 중'); ask = `다음 문제가 있어. 문제가 있는 항목만 고쳐서 같은 JSON 형식으로 다시 답해줘.\n- ${problems.join('\n- ')}`; }
    else if (best) { best.data.skipped = [...(best.data.skipped || []), ...problems.map((p) => `기본값 사용: ${p}`)]; return best; }
  }
  throw new Error('AI의 답을 읽지 못했어요. 다시 시도해주세요.');
}
const list = (v) => (Array.isArray(v) ? v.map((s) => String(s).slice(0, 200)).slice(0, 8) : []);

function create(body) {
  const topic = String(body.topic || '').trim().slice(0, 100), detail = String(body.detail || '').trim().slice(0, 1000);
  if (!topic) throw new Bad('주제를 적어주세요.');
  const opt = {};
  for (const [k, v] of Object.entries(OPTIONS)) { if (!v.includes(body[k])) throw new Bad('옵션을 다시 골라주세요.'); opt[k] = body[k]; }
  return job(async (say) => {
    say('Kiro와 연결하는 중');
    const session = await agent.session();
    say('게임을 구상하는 중');
    const base = {
      ...opt, topic, title: topic.slice(0, 40), tagline: '60초만 버텨보세요.', art: {}, words: {}, palette: {}, hooks: '',
      tune: { lives: 3, time: 60, speed: 1, bossHp: 45 },
      features: [{ title: '쏟아지는 위기', desc: '점점 빨라져요.' }, { title: '짜릿한 각성', desc: '아이템을 먹으면 강해져요.' }, { title: '마지막 관문', desc: '끝까지 버텨보세요.' }],
      characters: [{ art: 'player', name: '주인공', desc: '' }, { art: 'enemy', name: '적', desc: '' }, { art: 'boss', name: '보스', desc: '' }]
    };
    const { config, data } = await design(session, `${doc('AGENT.md')}\n\n## 이번 게임\n\n주제: ${topic}\n장르: ${opt.genre}\n시점: ${opt.camera}\n그래픽: ${opt.quality}\n세부 요청: ${detail || '없음'}\n\n모든 항목을 채워서 JSON으로 답해줘.`, base, true, say);
    const id = 'g' + Date.now().toString(36);
    buildGame(path.join(OUT, id, 'v1'), config);
    const meta = { id, topic, title: config.title, ...opt, versions: [{ n: 1, ask: detail || topic, applied: list(data.applied), skipped: list(data.skipped) }], final: null, published: null };
    save(meta);
    sessions.set(id, session);
    return meta;
  });
}

function edit(id, body) {
  const meta = load(id), ask = String(body.text || '').trim().slice(0, 1000), from = Number(body.version);
  if (!ask) throw new Bad('바꾸고 싶은 점을 적어주세요.');
  if (!meta.versions.some((v) => v.n === from)) throw new Bad('버전을 찾을 수 없어요.');
  return job(async (say) => {
    say('요청을 읽는 중');
    const now = load(id), base = configOf(id, from), last = now.versions.at(-1).n;
    let session = agent.child && from === last ? sessions.get(id) : null, intro = '';
    if (!session) { session = await agent.session(); intro = `${doc('AGENT.md')}\n\n## 지금 게임\n\n\`\`\`json\n${JSON.stringify(base)}\n\`\`\`\n\n`; }
    const { config, data } = await design(session, `${intro}수정 요청: ${ask}\n\n바뀌는 항목만 JSON으로 답해줘. applied와 skipped도 넣어줘.`, base, false, say);
    const n = last + 1;
    buildGame(path.join(gameDir(id), `v${n}`), config);
    now.versions.push({ n, from, ask, applied: list(data.applied), skipped: list(data.skipped) });
    now.title = config.title;
    save(now);
    sessions.set(id, session);
    return now;
  });
}

function finish(id, body) {
  const meta = load(id), v = Number(body.version);
  if (!meta.versions.some((x) => x.n === v)) throw new Bad('버전을 찾을 수 없어요.');
  const config = configOf(id, v), dir = path.join(gameDir(id), 'final');
  fs.rmSync(path.join(dir, 'trailer.mp4'), { force: true });
  fs.rmSync(path.join(dir, 'trailer.json'), { force: true });
  buildFinal(dir, config);
  Object.assign(meta, { final: v, title: config.title, published: null });
  save(meta);
  return { meta, ...(body.video ? trailer(id, config, dir, !!body.hd) : {}) };
}

const VIDEO = { normal: 'model muse_video_2_0', hd: 'model kling_4_5_preview, prompt_mode director, resolution 1080p' };
function trailer(id, config, dir, hd) {
  return job(async (say) => {
    say('예고편 장면을 구상하는 중');
    const session = await agent.session({ video: true });
    const { title, tagline, topic } = config;
    const about = `주제: ${topic}\n제목: ${title}\n한 줄 소개: ${tagline}`;
    const reply = await agent.ask(session, `${doc('TRAILER.md').replace('__SETTINGS__', hd ? VIDEO.hd : VIDEO.normal)}\n\n## 이번 주제\n\n${about}`, () => say('애니메이션 예고편을 만드는 중'), 1500000);
    const data = parse(reply);
    fs.writeFileSync(path.join(dir, 'trailer.json'), JSON.stringify(data, null, 2));
    if (!data.videoUrl) throw new Error(`영상은 만들지 못했어요. ${data.error || ''} 프롬프트는 trailer.json에 저장했어요.`);
    const url = new URL(data.videoUrl);
    if (url.protocol !== 'https:') throw new Error('영상 주소가 올바르지 않아요.');
    say('영상을 저장하는 중');
    const res = await fetch(url);
    if (!res.ok) throw new Error('영상을 내려받지 못했어요. 주소는 trailer.json에 있어요.');
    fs.writeFileSync(path.join(dir, 'trailer.mp4'), Buffer.from(await res.arrayBuffer()));
    return load(id);
  });
}

async function publish(id) {
  const meta = load(id), base = process.env.PLATFORM_URL;
  if (!meta.final) throw new Bad('먼저 소개 페이지를 만들어주세요.');
  if (!base) throw new Bad('.env에 PLATFORM_URL과 UPLOAD_KEY를 적으면 공개할 수 있어요.');
  const dir = path.join(gameDir(id), 'final'), config = configOf(id, meta.final), form = new FormData();
  form.set('title', config.title); form.set('description', config.tagline); form.set('author', process.env.AUTHOR || '익명'); form.set('type', 'game');
  for (const [name, type] of [['game.html', 'text/html'], ['intro.html', 'text/html'], ['trailer.mp4', 'video/mp4']]) {
    const file = path.join(dir, name);
    if (fs.existsSync(file)) form.set(name.split('.')[0], new Blob([fs.readFileSync(file)], { type }), name);
  }
  const res = await fetch(new URL('/api/projects', base), { method: 'POST', headers: { 'x-upload-key': process.env.UPLOAD_KEY || '' }, body: form }).catch(() => { throw new Bad('공유 플랫폼에 연결하지 못했어요. 서버가 켜져 있는지 확인해주세요.'); });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !/^https?:\/\//.test(data.url || '')) throw new Bad(`공유 플랫폼이 등록을 거절했어요(${res.status}).`);
  meta.published = data.url;
  save(meta);
  return meta;
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.mp4': 'video/mp4' };
function file(req, res, base, name) {
  const full = path.resolve(base, '.' + path.sep + name);
  if (!full.startsWith(base + path.sep) || !fs.existsSync(full) || !fs.statSync(full).isFile()) { res.writeHead(404).end('Not found'); return; }
  const size = fs.statSync(full).size, head = { 'content-type': TYPES[path.extname(full)] || 'application/octet-stream', 'cache-control': 'no-store', 'accept-ranges': 'bytes' };
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
  if (m && Number(m[1]) < size) {
    const start = Number(m[1]), end = Math.min(m[2] ? Number(m[2]) : size - 1, size - 1);
    res.writeHead(206, { ...head, 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': end - start + 1 });
    return fs.createReadStream(full, { start, end }).pipe(res);
  }
  res.writeHead(200, { ...head, 'content-length': size });
  fs.createReadStream(full).pipe(res);
}
async function bodyOf(req) {
  let s = '';
  for await (const c of req) { s += c; if (s.length > 20000) throw new Bad('내용이 너무 길어요.'); }
  try { return JSON.parse(s || '{}'); } catch { throw new Bad('요청 형식이 올바르지 않아요.'); }
}

http.createServer(async (req, res) => {
  const send = (code, data) => res.writeHead(code, { 'content-type': TYPES['.json'] }).end(JSON.stringify(data));
  try {
    const host = req.headers.host || '', origin = req.headers.origin;
    if (![`localhost:${PORT}`, `127.0.0.1:${PORT}`].includes(host) || (origin && origin !== `http://${host}`)) return send(403, { error: '이 컴퓨터에서만 쓸 수 있어요.' });
    const p = decodeURIComponent(new URL(req.url, 'http://x').pathname), post = req.method === 'POST';
    if (p.startsWith('/api/')) {
      const [, , kind, id, act] = p.split('/');
      if (kind === 'state') return send(200, { practice: PRACTICE, platform: !!process.env.PLATFORM_URL });
      if (kind === 'jobs' && jobs.has(id)) return send(200, jobs.get(id));
      if (kind === 'games' && !id && post) return send(200, create(await bodyOf(req)));
      if (kind === 'games' && !id) return send(200, fs.existsSync(OUT) ? fs.readdirSync(OUT).filter((d) => fs.existsSync(path.join(OUT, d, 'meta.json'))).map(load).reverse() : []);
      if (kind === 'games' && id && !act && !post) return send(200, load(id));
      if (kind === 'games' && post && act === 'edit') return send(200, edit(id, await bodyOf(req)));
      if (kind === 'games' && post && act === 'final') return send(200, finish(id, await bodyOf(req)));
      if (kind === 'games' && post && act === 'publish') return send(200, await publish(id));
      return send(404, { error: '없는 주소예요.' });
    }
    if (p.startsWith('/games/')) return file(req, res, OUT, p.slice(7));
    if (p === '/engine.js') return file(req, res, path.join(ROOT, 'templates'), 'engine.js');
    return file(req, res, path.join(ROOT, 'public'), p === '/' ? 'index.html' : p.slice(1));
  } catch (e) { if (!res.headersSent) send(e instanceof Bad ? 400 : 500, { error: e.message }); }
}).listen(PORT, '127.0.0.1', () => console.log(`한줄게임: http://localhost:${PORT}${PRACTICE ? '  (연습 모드: AI 없이 예시 게임이 나와요)' : ''}`));

process.on('SIGINT', () => { agent.stop(); process.exit(); });
