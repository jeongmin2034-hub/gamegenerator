import './env.js';
import { chooseAI } from './ai.js';
import http from 'node:http';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Agent } from './agent.js';
import { paint, matchColors, PLACE, canPaint, partsOf, sheetOf, applySheet } from './paint.js';
import { cover, portraits } from './cover.js';
import { parse, merge, buildGame, buildFinal, baseEngine, patchEngine, STYLES, freeCode, singleFile } from './build.js';
import { zip } from './zip.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, 'output');
const PORT = Number(process.env.PORT || 3000);
const PRACTICE = process.argv.includes('--practice');
const agent = new Agent(PRACTICE
  ? { cmd: process.execPath, args: [path.join(ROOT, 'test', 'fake-kiro.js')], cwd: path.join(OUT, '.work') }
  : chooseAI());

const OPTIONS = {
  genre: ['shooting', 'survivor', 'fps', 'fighting', 'platformer', 'puzzle', 'mystery', 'rhythm', 'racing', 'free'],
  camera: ['back', 'shoulder', 'low', 'high', 'top', 'bird', 'quarter', 'quarterL', 'side', 'dynamic', 'first', 'front'],
  style: STYLES,
  quality: ['low', 'mid', 'high'],
  difficulty: ['low', 'mid', 'high']
};
const guide = (genre) => { const part = doc('GENRES.md').split(/^# /m).find((p) => p.startsWith(genre)); return part ? `\n\n# 이 게임의 장르: ${part}` : ''; };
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

const STEPS = [['"player"', '주인공을 구상하는 중'], ['"enemy"', '적을 구상하는 중'], ['"threat"', '날아올 물건을 구상하는 중'], ['"scenery"', '배경을 구상하는 중'], ['"words"', '대사를 쓰는 중'], ['"hooks"', '특별 규칙을 만드는 중'], ['"levels"', '레벨업을 설계하는 중']];
const FLAG = process.allowedNodeEnvironmentFlags.has('--permission') ? '--permission' : '--experimental-permission';
function smoke(config, engine) {
  return new Promise((resolve) => {
    const file = path.join(ROOT, 'smoke.js'), { hooks, art, code, looks, ...rest } = config;
    const child = spawn(process.execPath, [FLAG, `--allow-fs-read=${ROOT}`, '--no-warnings', file], { env: {}, stdio: ['pipe', 'pipe', 'pipe'] });
    let out = '', err = '';
    const timer = setTimeout(() => { child.kill(); resolve(['게임이 끝나지 않고 멈춤(무한 반복 의심)']); }, 45000);
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { err += d; });
    child.stdin.on('error', () => {});
    child.on('error', () => { clearTimeout(timer); resolve([]); });
    child.on('close', () => { clearTimeout(timer); try { resolve(JSON.parse(out)); } catch { resolve([`검사 실패: ${err.slice(-200)}`]); } });
    child.stdin.end(JSON.stringify({ config: { ...rest, art: {} }, hooks: hooks || '', engine: (engine || baseEngine(config.genre)) + '\n' + freeCode(config) }));
  });
}
const engineOf = (id, v) => { const f = path.join(gameDir(id), `v${v}`, 'engine.js'); return fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : ''; };

const small = (config) => { const { art, looks, painter, ...rest } = config; return JSON.stringify(looks ? { ...rest, art: looks } : config); };
async function connect(tool) {
  for (let i = 0; i < 3; i++) {
    const session = await agent.session({ video: true });
    for (let k = 0; k < 2; k++) {
      const reply = await agent.ask(session, `연결 확인: 지금 네가 쓸 수 있는 도구 중에 이름에 ${tool}이 들어간 것이 있어? 도구를 호출하지 말고 YES나 NO 한 단어로만 답해.`, undefined, 90000);
      if (/yes/i.test(reply)) return session;
      await new Promise((r) => setTimeout(r, PRACTICE ? 50 : 5000));
    }
  }
  throw new Error('힉스필드에 연결하지 못했어요. 잠시 뒤 다시 눌러주세요. 계속 안 되면 터미널에서 claude를 켜고 /mcp에서 힉스필드 연결을 확인해주세요.');
}

async function higgsfield(jobs) {
  const session = await connect('generate_image');
  const reply = await agent.ask(session, `higgsfield MCP의 generate_image로 그림 ${jobs.length}장을 만들어. 아래 그림마다 generate_image를 한 번씩 호출해. **동시에 2장까지만** 그릴 수 있으니까, 2장을 요청하고 jobs_wait로 끝난 걸 확인한 다음 나머지를 요청해. 동시 개수 때문에 거절된 그림은 앞의 그림이 끝난 뒤 다시 요청해도 돼.
- 모든 그림: count 1. model, aspect_ratio, resolution은 그림마다 적힌 대로
- prompt는 번역하거나 줄이지 말고 아래 글을 그대로 넣어.
- 완성된 그림을 다시 만들지 마. 실패(failed)한 그림만 한 번 더 요청해. 결제, 플랜 변경, 체험 시작은 절대 하지 마. 거절되면 이유를 error에 적어.
- 답은 \`\`\`json 코드 블록 하나로만: { "images": [ { "index": 0, "url": "결과 이미지 주소 전체", "error": "" } ] }
- higgsfield 도구가 없으면 모든 error에 "힉스필드 연결 안 됨"이라고 적어.

${jobs.map((j, i) => `## 그림 ${i} (model ${j.place && j.key === 'backdrop' ? 'seedream_5_5' : 'nano_banana_3'}, aspect_ratio ${j.ratio}, resolution ${j.size.toLowerCase()}, use_case ${j.list ? 'characters' : 'places'})\n\n${j.prompt}`).join('\n\n')}`, undefined, 900000);
  const images = parse(reply).images || [];
  return Promise.all(jobs.map(async (_, i) => {
    const hit = images.find((x) => Number(x.index) === i);
    if (!hit?.url) return { error: String(hit?.error || '힉스필드가 그림을 주지 않음').slice(0, 160) };
    try {
      const url = new URL(hit.url); if (url.protocol !== 'https:' && !process.env.TEST_HTTP) throw new Error('그림 주소가 올바르지 않음');
      const res = await fetch(url, { signal: AbortSignal.timeout(60000) }); if (!res.ok) throw new Error(`그림을 내려받지 못함(${res.status})`);
      return { png: Buffer.from(await res.arrayBuffer()) };
    } catch (e) { return { error: e.message }; }
  }));
}

async function illustrate(session, config, base, say, data) {
  if (!config.looks) return;
  if (config.looks.backdrop) { delete config.looks.scenery; if (config.art.scenery === 'todo') delete config.art.scenery; }
  const keys = Object.keys(config.looks).filter((k) => config.looks[k] !== base.looks?.[k] || !config.art[k] || config.art[k] === 'todo');
  if (!keys.length) return;
  for (const k of keys) if (!base.art?.[k]) delete config.art[k];
  const { art, problems } = await paint(config.looks, keys, config.style, config.topic, say, config.painter === 'higgsfield' ? higgsfield : null).catch((e) => ({ art: {}, problems: [e.message] }));
  Object.assign(config.art, art);
  if (PLACE.some((k) => art[k]) || art.player) await matchColors(config).catch((e) => console.log('색 맞추기 실패:', e.message));
  if (!config.art.backdrop && !config.art.scenery && config.looks.backdrop) config.looks.scenery = config.looks.backdrop;
  const miss = keys.filter((k) => !art[k]), need = [...miss.filter((k) => !config.art[k] && !PLACE.includes(k)), ...(config.looks.scenery && !config.art.scenery && !config.art.backdrop ? ['scenery'] : [])];
  for (const k of miss) if (PLACE.includes(k) && !config.art[k]) delete config.looks[k];
  const who = config.painter === 'higgsfield' ? '힉스필드' : '제미나이';
  if (problems.length) console.log(who + ':', [...new Set(problems)].join(' / '));
  if (!miss.length) return;
  const why = [...new Set(problems)][0] || '그림이 비어 있음';
  if (need.length) {
    say(`${who}가 못 그린 그림 ${need.length}개를 ${agent.name}가 그리는 중`);
    try { const svg = merge(config, parse(await agent.ask(session, `이미지 생성에 실패했어. 이번에는 네가 직접 SVG로 그려줘. 처음에 준 SVG 규칙을 지켜. { "art": { ... } } 모양의 JSON으로 답하고, 다음 그림만 그려: ${need.map((k) => `${k}(${config.looks[k]})`).join(', ')}`)), false).config; for (const k of need) if (svg.art[k]?.startsWith('<')) config.art[k] = svg.art[k]; } catch (e) { console.log('그림 대체 실패:', e.message); }
    for (const k of need) if (config.art[k]) delete config.looks[k];
  }
  data.skipped = [...list(data.skipped), `${who} 그림 ${miss.length}개 실패: ${why}`.slice(0, 190)];
}

async function design(session, prompt, base, full, say, engine = '') {
  const words = (base.painter === 'higgsfield' || canPaint()) && (full || !!base.looks), result = await plan(session, words ? `${prompt}\n\n${doc('IMAGES.md')}` : prompt, base, full, say, engine, words);
  if (words) await illustrate(session, result.config, base, say, result.data);
  return result;
}

async function plan(session, prompt, base, full, say, engine, words) {
  const progress = (t) => { const hit = STEPS.filter(([k]) => t.includes(k)).pop(); if (hit) say(hit[1]); };
  let ask = prompt, best;
  for (let i = 0; i < 3; i++) {
    const reply = await agent.ask(session, ask, progress);
    let problems;
    try { const data = parse(reply), m = merge(best ? best.config : base, data, full && i === 0, words); best = { config: m.config, data: best ? { ...best.data, ...data } : data }; problems = m.problems; }
    catch { problems = ['JSON 형식이 올바르지 않음']; }
    if (best && !problems.length && !best.data.engine) { say('게임이 잘 돌아가는지 확인하는 중'); problems = await smoke(best.config, engine); }
    if (!problems.length) break;
    if (i === 2 || (i === 1 && best && !problems.some((p) => p.includes('실행 오류')))) {
      if (!best) throw new Error('AI의 답을 읽지 못했어요. 다시 시도해주세요.');
      if (problems.some((p) => p.includes('실행 오류') || p.includes('멈춤'))) { if (best.config.genre === 'free' && !base.code) throw new Error('이 게임은 규칙을 완성하지 못했어요. 규칙을 조금 단순하게 적어서 다시 시도해주세요.'); best.config.hooks = base.hooks || ''; if (base.code) best.config.code = base.code; }
      best.data.skipped = [...list(best.data.skipped), ...problems.map((p) => `적용하지 못함: ${p}`)];
      break;
    }
    say('문제를 고치는 중');
    ask = `다음 문제가 있어. 문제가 있는 항목만 고쳐서 같은 JSON 형식으로 다시 답해줘.\n- ${problems.join('\n- ')}`;
  }
  const want = typeof best.data.engine === 'string' ? best.data.engine.trim().slice(0, 1500) : '';
  if (!want) return { ...best, engine };
  return upgrade(session, want, best, base, engine, say);
}

async function upgrade(session, want, best, base, engine, say) {
  const source = engine || baseEngine(best.config.genre);
  let ask = `${doc('ENGINE.md')}\n\n## 추가할 기능\n\n${want}\n\n## 지금 엔진\n\n\`\`\`js\n${source}\n\`\`\``, problems = [];
  for (let i = 0; i < 3; i++) {
    say(i ? '엔진의 문제를 고치는 중' : '엔진에 새 기능을 만드는 중');
    const reply = await agent.ask(session, ask);
    const patched = patchEngine(source, reply);
    let config = best.config, data = {};
    problems = patched.problems;
    if (!problems.length) {
      if (/```json/.test(reply)) try { data = parse(reply); const m = merge(best.config, data, false, !!best.config.looks); config = m.config; problems = m.problems; } catch { problems = ['JSON 형식이 올바르지 않음']; }
      if (!problems.length) { say('바뀐 엔진으로 60초를 돌려보는 중'); problems = await smoke(config, patched.engine); }
    }
    if (!problems.length) return { config, engine: patched.engine, data: { ...best.data, applied: [...list(best.data.applied), ...(list(data.applied).length ? list(data.applied) : [`엔진에 추가: ${want.slice(0, 100)}`])], skipped: [...list(best.data.skipped), ...list(data.skipped)] } };
    ask = `적용하지 못했어. 엔진은 처음 받은 상태 그대로야. 모든 블록을 처음부터 다시 써줘.\n- ${problems.join('\n- ')}`;
  }
  if ((await smoke(best.config, engine)).length) best.config.hooks = base.hooks || '';
  return { ...best, engine, data: { ...best.data, skipped: [...list(best.data.skipped), `엔진에 추가하지 못함: ${want.slice(0, 120)} (${problems[0]})`] } };
}
const list = (v) => (Array.isArray(v) ? v.map((s) => String(s).slice(0, 200)).slice(0, 8) : []);

function create(body) {
  const topic = String(body.topic || '').trim().slice(0, 100), detail = String(body.detail || '').trim().slice(0, 1000);
  if (!topic) throw new Bad('주제를 적어주세요.');
  const opt = {};
  for (const [k, v] of Object.entries(OPTIONS)) { if (!v.includes(body[k])) throw new Bad('옵션을 다시 골라주세요.'); opt[k] = body[k]; }
  return job(async (say) => {
    say(`${agent.name}와 연결하는 중`);
    const session = await agent.session();
    say('게임을 구상하는 중');
    const base = {
      ...(body.painter === 'higgsfield' ? { painter: 'higgsfield' } : {}), ...opt, topic, title: topic.slice(0, 40), tagline: '60초만 버텨보세요.', art: {}, words: {}, palette: {}, hooks: '',
      tune: { lives: ['survivor', 'fps', 'platformer', 'rhythm'].includes(opt.genre) ? 5 : 3, time: { survivor: 90, fps: 90, fighting: 180, platformer: 120, puzzle: 120, mystery: 240, free: 90 }[opt.genre] || 60, speed: 1, bossHp: 45 },
      features: [{ title: '쏟아지는 위기', desc: '점점 빨라져요.' }, { title: '짜릿한 각성', desc: '아이템을 먹으면 강해져요.' }, { title: '마지막 관문', desc: '끝까지 버텨보세요.' }],
      characters: [{ art: 'player', name: '주인공', desc: '' }, { art: 'enemy', name: '적', desc: '' }, { art: 'boss', name: '보스', desc: '' }]
    };
    const { config, data, engine } = await design(session, `${doc('AGENT.md')}${guide(opt.genre)}\n\n## 이번 게임\n\n주제: ${topic}\n장르: ${opt.genre}\n시점: ${opt.camera}\n그림체: ${opt.style}\n그래픽: ${opt.quality}\n난이도: ${opt.difficulty}\n세부 요청: ${detail || '없음'}\n\n모든 항목을 채워서 JSON으로 답해줘.`, base, true, say);
    config.difficulty = opt.difficulty; config.style = opt.style;
    const id = 'g' + Date.now().toString(36);
    buildGame(path.join(OUT, id, 'v1'), config, engine);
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
    if (!session) { session = await agent.session(); intro = `${doc('AGENT.md')}${guide(base.genre)}\n\n## 지금 게임\n\n\`\`\`json\n${small(base)}\n\`\`\`\n\n`; }
    const { config, data, engine } = await design(session, `${intro}수정 요청: ${ask}\n\n바뀌는 항목만 JSON으로 답해줘. applied와 skipped도 넣어줘.`, base, false, say, engineOf(id, from));
    const n = last + 1;
    buildGame(path.join(gameDir(id), `v${n}`), config, engine);
    now.versions.push({ n, from, ask, applied: list(data.applied), skipped: list(data.skipped) });
    now.title = config.title;
    now.difficulty = config.difficulty || 'mid'; now.style = config.style || 'cartoon';
    save(now);
    sessions.set(id, session);
    return now;
  });
}

function repaint(id, body) {
  const from = Number(body.version);
  if (!load(id).versions.some((v) => v.n === from)) throw new Bad('버전을 찾을 수 없어요.');
  return job(async (say) => {
    const now = load(id), base = configOf(id, from), config = structuredClone(base), data = { applied: [], skipped: [] }, session = await agent.session();
    const keys = [...new Set([...Object.keys(base.art).filter((k) => k !== 'scenery'), ...PLACE])];
    if (keys.some((k) => !base.looks?.[k])) {
      say('그림 설명을 쓰는 중');
      const about = { title: base.title, tagline: base.tagline, genre: base.genre, camera: base.camera, style: base.style, topic: base.topic, world: base.world, words: base.words, characters: base.characters, features: base.features, data: base.data };
      const looks = parse(await agent.ask(session, `${doc('IMAGES.md')}${guide(base.genre)}\n\n## 할 일\n\n이미 만든 게임의 그림을 고급스럽게 다시 그릴 거야. 게임 정보를 보고 다음 그림의 영어 설명만 써줘: ${keys.join(', ')}\n\n\`\`\`json\n${JSON.stringify(about)}\n\`\`\`\n\n답은 { "art": { ... } } 모양의 JSON 하나로만 해.`)).art || {};
      config.looks = Object.fromEntries(keys.map((k) => [k, String(looks[k] || base.looks?.[k] || '').slice(0, 700)]).filter(([, v]) => v.length > 7));
    }
    if (!Object.keys(config.looks || {}).length) throw new Error('그림 설명을 만들지 못했어요. 다시 시도해주세요.');
    config.painter = 'higgsfield';
    const { art, problems } = await paint(config.looks, Object.keys(config.looks), config.style, config.topic, say, higgsfield);
    if (!Object.keys(art).length) throw new Error(`그림을 만들지 못했어요. ${problems[0] || ''}`);
    Object.assign(config.art, art);
    await matchColors(config).catch((e) => console.log('색 맞추기 실패:', e.message));
    const n = now.versions.at(-1).n + 1, miss = keys.filter((k) => !art[k]);
    buildGame(path.join(gameDir(id), `v${n}`), config, engineOf(id, from));
    now.versions.push({ n, from, ask: '힉스필드로 그림 다시 그리기', applied: [`그림 ${Object.keys(art).length}개를 새로 그림`], skipped: miss.length ? [`원래 그림을 쓴 것 ${miss.length}개: ${problems[0] || ''}`.slice(0, 190)] : [] });
    save(now); sessions.delete(id);
    return now;
  });
}

function redraw(id, from, part, image) {
  if (!load(id).versions.some((v) => v.n === from)) throw new Bad('버전을 찾을 수 없어요.');
  return job(async (say) => {
    say('그림을 잘라서 게임에 넣는 중');
    const now = load(id), config = configOf(id, from), info = partsOf(config).find((p) => p.id === part), art = await applySheet(config, part, image), n = now.versions.at(-1).n + 1, miss = info.keys.filter((k) => !art[k]);
    Object.assign(config.art, art);
    buildGame(path.join(gameDir(id), `v${n}`), config, engineOf(id, from));
    now.versions.push({ n, from, ask: `AI 그림 적용: ${info.label}`, applied: [`그림 ${Object.keys(art).length}개를 새 그림으로 바꿈`], skipped: miss.length ? [`새 그림에서 찾지 못해 원래 그림을 쓴 것 ${miss.length}개`] : [] });
    save(now); sessions.delete(id);
    return now;
  });
}

const fileTitle = (meta) => meta.title.replace(/[\\/:*?"<>|.\x00-\x1f]/g, '').trim() || 'game';
async function share(id, config) {
  const dir = path.join(OUT, 'upload'), name = path.join(dir, fileTitle(load(id)));
  try {
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(name + '.html', singleFile(path.join(gameDir(id), 'final')));
    fs.writeFileSync(name + ' 대표 이미지.png', await cover(config));
  } catch (e) { console.error('공유용 파일 저장 실패:', e.message); }
}

async function finish(id, body) {
  const meta = load(id), v = Number(body.version);
  if (!meta.versions.some((x) => x.n === v)) throw new Bad('버전을 찾을 수 없어요.');
  const config = configOf(id, v), dir = path.join(gameDir(id), 'final');
  let prompt = '';
  try { const old = JSON.parse(fs.readFileSync(path.join(dir, 'trailer.json'), 'utf8')); if (meta.final === v && !old.videoUrl && String(old.prompt).length > 500) prompt = old.prompt; } catch {}
  fs.rmSync(path.join(dir, 'trailer.json'), { force: true });
  buildFinal(dir, config, engineOf(id, v));
  Object.assign(meta, { final: v, title: config.title, published: null });
  save(meta);
  await share(id, config);
  return { meta, ...(body.video ? trailer(id, config, dir, videoSet(body.model, body.size), prompt) : {}) };
}

const VIDEO = {
  seedance: { sizes: ['480p', '720p'], set: 'model seedance_2_5, generate_audio true', text: ', mode t2v', refs: ', mode omni_reference' },
  wan: { sizes: ['480p', '720p', '1080p'], set: 'model happy_wan, mode generate, generate_audio true' },
  muse: { sizes: [], set: 'model muse_video_2_0, mode generate' }
};
function videoSet(model, size) {
  const m = Object.hasOwn(VIDEO, String(model)) ? VIDEO[model] : VIDEO.seedance;
  return { ...m, set: m.set + (m.sizes.length ? `, resolution ${m.sizes.includes(size) ? size : m.sizes[0]}` : '') };
}
async function upload(session, pics) {
  const seen = [];
  agent.taps.set(session, seen);
  try { await agent.ask(session, `참고 그림 올리기: higgsfield MCP의 media_upload를 한 번만 호출해. files: ${JSON.stringify(pics.map((p) => ({ filename: p.file, content_type: 'image/png' })))}\n파일은 이 프로그램이 직접 올리니까 curl은 실행하지 마. 주소를 옮겨 적지 말고 DONE이라고만 답해.`, undefined, 120000); }
  finally { agent.taps.delete(session); }
  const text = seen.join('\n').replace(/\\u0026/g, '&'), ids = [];
  for (const p of pics) {
    const [, link] = new RegExp(`@"?${p.file.replace('.', '\\.')}"?[^']*'(https?://[^'\\s]+)'`).exec(text) || [];
    const url = new URL(link || ''), [mediaId] = /[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/.exec(url.pathname) || [];
    if (!mediaId || (!process.env.TEST_HTTP && (url.protocol !== 'https:' || !url.hostname.endsWith('.higgsfield.ai')))) throw new Error('올릴 주소가 올바르지 않음');
    const res = await fetch(url, { method: 'PUT', headers: { 'content-type': 'image/png' }, body: p.png, signal: AbortSignal.timeout(60000) });
    if (!res.ok) throw new Error(`그림을 올리지 못함(${res.status})`);
    ids.push(mediaId);
  }
  const reply = await agent.ask(session, `참고 그림 확인: higgsfield MCP의 media_confirm을 호출해. type image, media_ids ${JSON.stringify(ids)}\n모두 확인되면 OK, 하나라도 실패하면 FAIL이라고만 답해.`, undefined, 120000);
  if (!/ok/i.test(reply) || /fail/i.test(reply)) throw new Error('올린 그림이 확인되지 않음');
  return ids;
}
function trailer(id, config, dir, settings, prompt) {
  return job(async (say) => {
    if (prompt) fs.writeFileSync(path.join(dir, 'trailer.json'), JSON.stringify({ prompt, videoUrl: '', error: '만드는 중에 멈춤' }, null, 2));
    say('힉스필드에 연결하는 중');
    const session = await connect('generate_video');
    say('게임 캐릭터 그림을 힉스필드에 올리는 중');
    let pics = [], ids = [], note = '';
    try { pics = await portraits(config); ids = await upload(session, pics); }
    catch (e) { ids = []; note = '캐릭터 그림을 올리지 못해서 글 설명으로만 만들었어요.'; console.error('참고 그림:', e.message); }
    say('예고편 장면을 구상하는 중');
    const refs = ids.length ? `medias에는 ${JSON.stringify(ids.map((value) => ({ value, role: 'image_references' })))}를 이 순서 그대로 넣어. 프롬프트의 PROTAGONIST 줄 앞에 이 문장을 그대로 넣어: "${pics.map((p, i) => `${p.role} follows reference image ${i + 1}`).join('; ')}. Keep each design (face, hair, colors, outfit, weapon, body shape) from its reference, redrawn in the feature-film anime style with cinematic proportions; do not copy the pixel or game art style or the white background."` : '이미지는 첨부하지 마.';
    const { title, tagline, topic } = config;
    const about = `주제: ${topic}\n제목: ${title}\n한 줄 소개: ${tagline}`;
    const reply = await agent.ask(session, `${doc('TRAILER.md').replace('__SETTINGS__', settings.set + ((ids.length ? settings.refs : settings.text) || '')).replace('__REFS__', () => refs)}\n\n## 이번 주제\n\n${about}\n\n## 게임 캐릭터\n\n${pics.map((p) => `- ${p.role}: ${p.text || '참고 그림과 똑같이'}`).join('\n') || '설명 없음. 주제에 맞게 정해.'}${prompt ? `\n\n## 이미 완성한 프롬프트\n\n새로 쓰지 말고 아래 프롬프트를 그대로 써서 영상만 만들어.\n\n${prompt}` : ''}`, () => say('애니메이션 예고편을 만드는 중'), 1500000);
    const data = parse(reply);
    fs.writeFileSync(path.join(dir, 'trailer.json'), JSON.stringify(data, null, 2));
    if (!data.videoUrl) throw new Error(`영상은 만들지 못했어요. ${data.error || ''} 프롬프트는 trailer.json에 저장했어요.`);
    const url = new URL(data.videoUrl);
    if (url.protocol !== 'https:') throw new Error('영상 주소가 올바르지 않아요.');
    say('영상을 저장하는 중');
    const res = await fetch(url);
    if (!res.ok) throw new Error('영상을 내려받지 못했어요. 주소는 trailer.json에 있어요.');
    fs.writeFileSync(path.join(dir, 'trailer.mp4'), Buffer.from(await res.arrayBuffer()));
    await share(id, config);
    return { ...load(id), note };
  });
}

function bundle(id) {
  const meta = load(id), dir = path.join(gameDir(id), 'final');
  if (!meta.final) throw new Bad('먼저 소개 페이지를 만들어주세요.');
  const folder = meta.title.replace(/[\\/:*?"<>|.\x00-\x1f]/g, '').trim() || 'game';
  const files = ['game.html', 'intro.html', 'trailer.mp4'].filter((n) => fs.existsSync(path.join(dir, n)));
  const config = configOf(id, meta.final);
  const info = { title: config.title, description: config.tagline, author: process.env.AUTHOR || '', type: 'game' };
  return { name: folder + '.zip', data: zip([{ name: 'info.json', data: Buffer.from(JSON.stringify(info, null, 2)) }, ...files.map((n) => ({ name: n, data: n === 'intro.html' ? Buffer.from(singleFile(dir)) : fs.readFileSync(path.join(dir, n)) }))]) };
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
  form.set('zip', new Blob([bundle(id).data], { type: 'application/zip' }), 'download.zip');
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
  const size = fs.statSync(full).size, head = { 'content-type': TYPES[path.extname(full)] || 'application/octet-stream', 'cache-control': 'no-store', 'accept-ranges': 'bytes', ...(base === OUT && full.endsWith('.html') ? { 'content-security-policy': 'sandbox allow-scripts allow-popups allow-pointer-lock' } : {}) };
  const m = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || '');
  if (m && Number(m[1]) < size) {
    const start = Number(m[1]), end = Math.min(m[2] ? Number(m[2]) : size - 1, size - 1);
    res.writeHead(206, { ...head, 'content-range': `bytes ${start}-${end}/${size}`, 'content-length': end - start + 1 });
    return fs.createReadStream(full, { start, end }).pipe(res);
  }
  res.writeHead(200, { ...head, 'content-length': size });
  fs.createReadStream(full).pipe(res);
}
async function imageOf(req) { const list = []; let n = 0; for await (const c of req) { list.push(c); n += c.length; if (n > 30e6) throw new Bad('그림 파일이 너무 커요.'); } return Buffer.concat(list); }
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
    const url = new URL(req.url, 'http://x'), p = decodeURIComponent(url.pathname), q = (k) => url.searchParams.get(k), post = req.method === 'POST';
    if (p.startsWith('/api/')) {
      const [, , kind, id, act] = p.split('/');
      if (kind === 'state') return send(200, { practice: PRACTICE, platform: !!process.env.PLATFORM_URL });
      if (kind === 'jobs' && jobs.has(id)) return send(200, jobs.get(id));
      if (kind === 'games' && !id && post) return send(200, create(await bodyOf(req)));
      if (kind === 'games' && !id) return send(200, fs.existsSync(OUT) ? fs.readdirSync(OUT).filter((d) => fs.existsSync(path.join(OUT, d, 'meta.json'))).map(load).reverse() : []);
      if (kind === 'games' && act === 'download' && !post) {
        const { name, data } = bundle(id);
        return res.writeHead(200, { 'content-type': 'application/zip', 'content-length': data.length, 'content-disposition': `attachment; filename="game.zip"; filename*=UTF-8''${encodeURIComponent(name).replace(/['()*]/g, (c) => '%' + c.charCodeAt(0).toString(16))}` }).end(data);
      }
      if (kind === 'games' && act === 'single' && !post) {
        const meta = load(id); if (!meta.final) throw new Bad('먼저 소개 페이지를 만들어주세요.');
        return res.writeHead(200, { 'content-type': TYPES['.html'], 'content-disposition': `attachment; filename="game.html"; filename*=UTF-8''${encodeURIComponent(fileTitle(meta) + '.html').replace(/['()*]/g, (c) => '%' + c.charCodeAt(0).toString(16))}` }).end(singleFile(path.join(gameDir(id), 'final')));
      }
      if (kind === 'games' && act === 'parts' && !post) return send(200, partsOf(configOf(id, Number(q('v')))).map(({ keys, ...x }) => x));
      if (kind === 'games' && act === 'sheet' && !post) { const png = await sheetOf(configOf(id, Number(q('v'))), q('part')); return res.writeHead(200, { 'content-type': 'image/png', 'cache-control': 'no-store' }).end(png); }
      if (kind === 'games' && act === 'art' && post) return send(200, redraw(id, Number(q('v')), q('part'), await imageOf(req)));
      if (kind === 'games' && id && !act && !post) return send(200, load(id));
      if (kind === 'games' && post && act === 'repaint') return send(200, repaint(id, await bodyOf(req)));
      if (kind === 'games' && post && act === 'edit') return send(200, edit(id, await bodyOf(req)));
      if (kind === 'games' && post && act === 'final') return send(200, await finish(id, await bodyOf(req)));
      if (kind === 'games' && post && act === 'publish') return send(200, await publish(id));
      return send(404, { error: '없는 주소예요.' });
    }
    if (p.startsWith('/games/')) return file(req, res, OUT, p.slice(7));
    if (p === '/engine.js') { res.writeHead(200, { 'content-type': TYPES['.js'], 'cache-control': 'no-store' }).end(baseEngine('all')); return; }
    if (p === '/sounds.json') { const d = path.join(ROOT, 'public', 'sounds'); return send(200, fs.existsSync(d) ? fs.readdirSync(d).filter((n) => /\.(ogg|mp3|wav)$/i.test(n)) : []); }
    return file(req, res, path.join(ROOT, 'public'), p === '/' ? 'index.html' : p.slice(1));
  } catch (e) { if (!res.headersSent) send(e instanceof Bad ? 400 : 500, { error: e.message }); }
}).listen(PORT, '127.0.0.1', () => console.log(`한줄게임: http://localhost:${PORT}${PRACTICE ? '  (연습 모드: AI 없이 예시 게임이 나와요)' : `  (AI: ${agent.name})`}`));

process.on('SIGINT', () => { agent.stop(); process.exit(); });
