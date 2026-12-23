const MODEL = () => process.env.IMAGE_MODEL || 'gemini-nano-banana-2.1';
const BASE = () => process.env.GEMINI_URL || 'https://generativelanguage.googleapis.com/v1beta';
export const canPaint = () => !!process.env.GEMINI_API_KEY;

const STYLE = {
  cartoon: 'polished modern mobile game art, bold clean dark outlines, rich cel shading, vivid colors', pixel: 'crisp 32-bit pixel art with a limited palette and dark pixel outlines', retro: '1990s arcade pixel art, saturated colors, dark outlines',
  neon: 'synthwave game art, saturated colors, sharp dark outlines, bright neon rim light on the edges', watercolor: 'soft hand-painted watercolor storybook art with fine ink outlines', paper: 'layered paper cut-out craft, visible paper edges, simple flat shapes',
  comic: 'american comic book art, heavy black ink outlines, flat bold colors, strong shadows', noir: 'high-contrast film noir comic art, mostly black, white and gray, dark outlines', clay: 'cute handmade plasticine clay models, soft studio light, rounded chunky shapes', doodle: 'charming hand-drawn crayon and ballpoint pen doodles, wobbly dark outlines'
};
const BACK = 'The entire background is one perfectly flat solid pure magenta color (#FF00FF), with no gradient, no shadow, no floor, no texture and no frame. Never use magenta or hot pink inside the subjects.';
const RULE = 'Original designs only. No text, letters, numbers, logos or watermarks.';

function find(o) {
  if (!o || typeof o !== 'object') return '';
  if (typeof o.data === 'string' && o.data.length > 500 && !/^(text|audio|video)\//.test(o.mime_type || o.mimeType || '')) return o.data;
  for (const v of Object.values(o)) { const hit = find(v); if (hit) return hit; }
  return '';
}

async function post(path, body) {
  const res = await fetch(`${BASE()}/${path}`, { method: 'POST', headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY, 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(180000) });
  const data = await res.json().catch(() => ({}));
  if (res.ok) return { data: find(data), why: '그림이 오지 않음(안전 필터일 수 있음)' };
  return { status: res.status, why: String(data.error?.message || res.statusText).replaceAll(process.env.GEMINI_API_KEY, '***').slice(0, 200) };
}

async function draw(prompt, ratio, size, ref) {
  let r = await post('interactions', { model: MODEL(), input: ref ? [{ type: 'text', text: prompt }, { type: 'image', mime_type: 'image/png', data: ref }] : prompt, response_format: { type: 'image', mime_type: 'image/png', aspect_ratio: ratio, image_size: size } });
  if ([400, 404].includes(r.status) && !/api key/i.test(r.why)) {
    const parts = [{ text: prompt }, ...(ref ? [{ inlineData: { mimeType: 'image/png', data: ref } }] : [])], first = r.why;
    r = await post(`models/${MODEL()}:generateContent`, { contents: [{ role: 'user', parts }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: ratio, imageSize: size } } });
    if (!r.data) r.why = first;
  }
  if (r.data) return Buffer.from(r.data, 'base64');
  if (r.status === 429) throw new Error('제미나이 사용 한도를 넘었거나 결제가 연결되지 않았어요.');
  if (r.status === 401 || r.status === 403 || /api key/i.test(r.why)) throw new Error('제미나이 API 키가 올바르지 않아요. .env의 GEMINI_API_KEY를 확인해주세요.');
  throw new Error(r.why);
}

async function lib() { try { return (await import('sharp')).default; } catch { throw new Error('이미지 도구가 없어요. game-generator 폴더에서 npm.cmd install을 실행해주세요.'); } }

export async function cutout(sharp, buffer) {
  const { data: p, info: { width: w, height: h } } = await sharp(buffer).ensureAlpha().raw().toBuffer({ resolveWithObject: true }), n = w * h;
  const edge = []; for (let x = 0; x < w; x += 7) edge.push(x, (h - 1) * w + x); for (let y = 0; y < h; y += 7) edge.push(y * w, y * w + w - 1);
  const mid = (k) => edge.map((i) => p[i * 4 + k]).sort((a, b) => a - b)[edge.length >> 1], bg = [mid(0), mid(1), mid(2)], m0 = Math.min(bg[0], bg[2]) - bg[1];
  if (m0 < 90) throw new Error('배경을 한 가지 색으로 그리지 않음');
  const like = (i) => (Math.min(p[i * 4], p[i * 4 + 2]) - p[i * 4 + 1]) / m0, near = (i) => Math.abs(p[i * 4] - bg[0]) + Math.abs(p[i * 4 + 1] - bg[1]) + Math.abs(p[i * 4 + 2] - bg[2]);
  const out = new Uint8Array(n), stack = new Int32Array(n); let top = 0;
  const push = (i) => { if (!out[i] && near(i) < 170 && like(i) > 0.55) { out[i] = 1; stack[top++] = i; } };
  for (let x = 0; x < w; x++) { push(x); push((h - 1) * w + x); } for (let y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
  while (top) { const i = stack[--top], x = i % w; if (x) push(i - 1); if (x < w - 1) push(i + 1); if (i >= w) push(i - w); if (i < n - w) push(i + w); }
  for (let i = 0; i < n; i++) if (!out[i] && near(i) < 60) out[i] = 1;
  let rim = []; const seen = Uint8Array.from(out); for (let i = 0; i < n; i++) if (out[i]) { p[i * 4 + 3] = 0; const x = i % w; for (const j of [x ? i - 1 : i, x < w - 1 ? i + 1 : i, i >= w ? i - w : i, i < n - w ? i + w : i]) if (!seen[j]) { seen[j] = 1; rim.push(j); } }
  for (let step = 0; step < 3; step++) { const next = []; for (const i of rim) { const k = Math.min(1, Math.max(0, like(i))), a = 1 - k; for (let c = 0; c < 3; c++) p[i * 4 + c] = Math.min(255, Math.max(0, a > 0.08 ? (p[i * 4 + c] - k * bg[c]) / a : 30)); p[i * 4 + 3] = Math.round(255 * Math.min(1, a * (step ? 1.25 : 1))); const x = i % w; for (const j of [x ? i - 1 : i, x < w - 1 ? i + 1 : i, i >= w ? i - w : i, i < n - w ? i + w : i]) if (!seen[j]) { seen[j] = 1; next.push(j); } } rim = next; }
  return { p, w, h };
}

export function boxes({ p, w, h }, cols, rows) {
  const S = Math.max(2, Math.round(w / 400)), gw = Math.floor(w / S), gh = Math.floor(h / S), on = new Uint8Array(gw * gh), id = new Int32Array(gw * gh), list = [];
  for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) on[y * gw + x] = p[((y * S + (S >> 1)) * w + x * S + (S >> 1)) * 4 + 3] > 90 ? 1 : 0;
  for (let i = 0; i < on.length; i++) if (on[i] && !id[i]) { const c = { n: 0, sx: 0, sy: 0, x0: gw, y0: gh, x1: 0, y1: 0, id: list.length + 1 }, st = [i]; id[i] = c.id; while (st.length) { const j = st.pop(), x = j % gw, y = (j / gw) | 0; c.n++; c.sx += x; c.sy += y; c.x0 = Math.min(c.x0, x); c.x1 = Math.max(c.x1, x); c.y0 = Math.min(c.y0, y); c.y1 = Math.max(c.y1, y); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const X = x + a, Y = y + b, k = Y * gw + X; if (X >= 0 && Y >= 0 && X < gw && Y < gh && on[k] && !id[k]) { id[k] = c.id; st.push(k); } } } list.push(c); }
  const cells = Array.from({ length: cols * rows }, () => null), small = gw * gh / (cols * rows) * 0.0012;
  for (const c of list) { if (c.n < small || (c.n < small * 25 && c.sx / c.n > gw * 0.89 && c.sy / c.n > gh * 0.89)) continue; const q = Math.min(rows - 1, Math.floor(c.sy / c.n / gh * rows)) * cols + Math.min(cols - 1, Math.floor(c.sx / c.n / gw * cols)), b = cells[q]; if (!b) cells[q] = { x0: c.x0, y0: c.y0, x1: c.x1, y1: c.y1, n: c.n, ids: new Set([c.id]) }; else { b.x0 = Math.min(b.x0, c.x0); b.y0 = Math.min(b.y0, c.y0); b.x1 = Math.max(b.x1, c.x1); b.y1 = Math.max(b.y1, c.y1); b.n += c.n; b.ids.add(c.id); } }
  return cells.map((b) => (b && b.n > gw * gh / (cols * rows) * 0.02 ? { left: Math.max(0, (b.x0 - 1) * S), top: Math.max(0, (b.y0 - 1) * S), width: Math.min(w - Math.max(0, (b.x0 - 1) * S), (b.x1 - b.x0 + 3) * S), height: Math.min(h - Math.max(0, (b.y0 - 1) * S), (b.y1 - b.y0 + 3) * S), mine: (x, y) => { const k = id[Math.min(gh - 1, (y / S) | 0) * gw + Math.min(gw - 1, (x / S) | 0)]; return !k || b.ids.has(k); } } : null));
}

const FLOAT = /^(threat|bullet|item|gem|sky|tile|extra)/;
export async function sprite(sharp, cut, b, key) {
  const raw = Buffer.alloc(b.width * b.height * 4); for (let y = 0; y < b.height; y++) for (let x = 0; x < b.width; x++) { const s = ((b.top + y) * cut.w + b.left + x) * 4, d = (y * b.width + x) * 4; if (b.mine(b.left + x, b.top + y)) cut.p.copy(raw, d, s, s + 4); }
  const float = FLOAT.test(key), im = await sharp(raw, { raw: { width: b.width, height: b.height, channels: 4 } }).resize(float ? 360 : 384, float ? 400 : 456, { fit: 'inside' }).png().toBuffer(), m = await sharp(im).metadata();
  const top = float ? Math.round((480 - m.height) / 2) : 466 - m.height;
  return 'data:image/webp;base64,' + (await sharp({ create: { width: 400, height: 480, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: im, left: Math.round((400 - m.width) / 2), top: Math.max(0, top) }]).webp({ quality: 86 }).toBuffer()).toString('base64');
}

export const roomArt = async (sharp, png) => 'data:image/webp;base64,' + (await sharp(png).resize(960, 540, { fit: 'cover' }).webp({ quality: 82 }).toBuffer()).toString('base64');
async function sceneryArt(sharp, cut) {
      let y0 = 0; const { p, w, h } = cut; for (let y = 0; y < h; y++) { let n = 0; for (let x = 0; x < w; x += 3) if (p[(y * w + x) * 4 + 3] > 120) n++; if (n > w / 3 * 0.02) { y0 = y; break; } }
      let y1 = h; for (let y = h - 1; y > y0; y--) { let n = 0; for (let x = 0; x < w; x += 3) if (p[(y * w + x) * 4 + 3] > 120) n++; if (n > w / 3 * 0.6) { y1 = y + 1; break; } }
      const half = await sharp(p, { raw: { width: w, height: h, channels: 4 } }).extract({ left: 0, top: y0, width: w, height: Math.max(20, y1 - y0) }).resize(1400, 520, { fit: 'cover', position: 'bottom' }).png().toBuffer(), flip = await sharp(half).flop().png().toBuffer();
      return 'data:image/webp;base64,' + (await sharp({ create: { width: 2800, height: 520, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: half, left: 0, top: 0 }, { input: flip, left: 1400, top: 0 }]).webp({ quality: 80 }).toBuffer()).toString('base64');
}

export const PLACE = ['backdrop', 'floor', 'side', 'wall', 'soil'];
export const webp = async (im, q = 82) => 'data:image/webp;base64,' + (await im.webp({ quality: q }).toBuffer()).toString('base64');
export async function placeArt(sharp, key, png) {
  const { width: w, height: h } = await sharp(png).metadata();
  if (key === 'backdrop') return { backdrop: await webp(sharp(png).resize(1920, Math.round(1920 * h / w)), 80) };
  const out = {}, a = Math.floor(w / 2), b = Math.floor(h / 2), m = Math.round(a * 0.06); for (const [i, k] of ['floor', 'side', 'wall', 'soil'].entries()) out[k] = await webp(sharp(png).extract({ left: (i % 2) * a + m, top: (i >> 1) * b + m, width: a - m * 2, height: b - m * 2 }).resize(512, 512, { fit: 'fill' }), 80);
  return out;
}
const hex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export async function matchColors(config) {
  const sharp = await lib(), art = config.art, part = async (v, box) => { const im = sharp(bytes(v)), m = await im.metadata(), [x, y, w, h] = box; const s = await sharp(await im.extract({ left: Math.round(x * m.width), top: Math.round(y * m.height), width: Math.max(1, Math.floor(w * m.width)), height: Math.max(1, Math.floor(h * m.height)) }).removeAlpha().png().toBuffer()).stats(); return s.channels.slice(0, 3).map((c) => c.mean); };
  const all = [0, 0, 1, 1], pal = { ...config.palette }, two = (c) => [hex(c), hex(c.map((v) => v * 0.94))];
  if (art.backdrop?.startsWith('data:')) { const top = await part(art.backdrop, [0, 0, 1, 0.12]), low = await part(art.backdrop, [0, 0.42, 1, 0.12]), base = await part(art.backdrop, [0, 0.9, 1, 0.1]); pal.sky = [hex(top), hex(low)]; pal.fog = hex(low.map((v, i) => v * 0.55 + base[i] * 0.45)); pal.hill = hex(base); config.ambient = hex(low.map((v) => v * 0.6 + 100)); }
  if (art.floor?.startsWith('data:')) { const c = await part(art.floor, all); pal.path = two(c); pal.road = two(c); pal.edge = hex(c.map((v) => v * 0.62)); }
  if (art.side?.startsWith('data:')) pal.grass = two(await part(art.side, all));
  if (art.wall?.startsWith('data:')) { const c = await part(art.wall, all); pal.wall = [hex(c), hex(c.map((v) => v * 0.86)), hex(c.map((v) => v * 1.12))]; pal.roof = hex(c.map((v) => v * 0.6)); }
  if (art.soil?.startsWith('data:')) pal.trunk = hex(await part(art.soil, all));
  config.palette = pal; config.painted = config.style || 'cartoon';
}
const sorted = (keys) => { const at = (k) => (ORDER.indexOf(k) + 1 || 99); return keys.filter((k) => k !== 'scenery' && k !== 'room' && !PLACE.includes(k)).sort((x, y) => at(x) - at(y)); };
const grid = (n) => (n === 1 ? [1, 1, '1:1'] : n <= 4 ? [2, 2, '1:1'] : n <= 6 ? [3, 2, '3:2'] : [3, 3, '1:1']);

export async function paint(looks, keys, style, topic, say = () => {}, many = null) {
  const sharp = await lib(), art = {}, problems = [], look = STYLE[style] || STYLE.cartoon, one = sorted(keys), who = many ? '힉스필드' : '제미나이';
  const sheet = (list) => {
    const [cols, rows, ratio] = grid(list.length), lines = list.map((k, i) => `Cell ${i + 1} (row ${Math.floor(i / cols) + 1}, column ${(i % cols) + 1}): ${looks[k]}`).join('\n');
    return { list, cols, rows, ratio, size: list.length > 1 ? '2K' : '1K', prompt: `${list.length === 1 ? 'A single video game sprite' : `A video game sprite sheet arranged as an invisible grid of ${cols} columns and ${rows} rows, exactly ${list.length} separate subjects, one per cell`}. Game theme: ${topic}. Art style for every subject: ${look}, premium quality like a hit mobile game. All subjects look like they come from the same game.\n\n${lines}\n\nEach subject is complete, seen in full, centered in its cell and fills about 75% of it, with wide empty space around it. Subjects never touch each other or the image border. No glow, halo or motion lines around the subjects. Do not draw grid lines, cell borders or labels. ${BACK} ${RULE}` };
  };
  const use = async (job, png) => {
    if (job.list) { const cut = await cutout(sharp, png), found = boxes(cut, job.cols, job.rows); for (const [i, k] of job.list.entries()) if (found[i]) art[k] = await sprite(sharp, cut, found[i], k); }
    else if (job.place) Object.assign(art, await placeArt(sharp, job.key, png));
    else if (job.key === 'room') art.room = await roomArt(sharp, png); else art.scenery = await sceneryArt(sharp, await cutout(sharp, png));
  };
  const run = async (jobs) => {
    let ref = '';
    if (many) { const got = await many(jobs); for (const [i, job] of jobs.entries()) try { if (got[i].error) throw new Error(got[i].error); await use(job, got[i].png); } catch (e) { problems.push(e.message); } return; }
    const solo = async (job) => { for (let i = 0; i < 2; i++) try { const png = await draw(ref && job.list ? `${job.prompt} The attached image shows characters from the same game: keep the same designs, colors and art style.` : job.prompt, job.ratio, job.size, job.list ? ref : ''); await use(job, png); if (job.list && !ref) ref = (await sharp(png).resize(1024, 1024, { fit: 'inside' }).png().toBuffer()).toString('base64'); return; } catch (e) { if (i || /키|한도|도구/.test(e.message)) { problems.push(e.message); return; } } };
    const back = Promise.all(jobs.filter((j) => !j.list).map(solo)); for (const job of jobs.filter((j) => j.list)) await solo(job); await back;
  };
  const jobs = []; for (let i = 0; i < one.length; i += 9) jobs.push(sheet(one.slice(i, i + 9)));
  const nice = `Art style: ${look}, premium quality like a hit mobile game.`;
  if (keys.includes('backdrop')) jobs.push({ key: 'backdrop', place: 1, ratio: '21:9', size: '2K', prompt: `Wide panoramic background painting for a video game, no characters. Game theme: ${topic}. Place: ${looks.backdrop}. ${nice} The sky or ceiling fills the upper half. The place stands in the lower half and ends in open ground that reaches the whole bottom edge. Soft atmospheric depth, one consistent light from the upper left. No people, no road. ${RULE}` });
  if (keys.some((k) => PLACE.includes(k) && k !== 'backdrop')) jobs.push({ key: 'textures', place: 1, ratio: '1:1', size: '2K', prompt: `A square game texture sheet split into four equal square quarters, 2 columns and 2 rows, each quarter filled edge to edge with one flat seamless material. Game theme: ${topic}. ${nice} Top left: ${looks.floor || 'the walking path of this place'}, seen from directly above. Top right: ${looks.side || 'the natural ground beside the path'}, seen from directly above. Bottom left: ${looks.wall || 'a wall of this place'}, seen from the front. Bottom right: ${looks.soil || 'the earth below the ground'}, seen from the front. Even small-scale detail everywhere, colors that match each other, no perspective, no large objects, no shadows, no gaps between quarters. ${RULE}` });
  if (keys.includes('scenery') && !keys.includes('backdrop')) jobs.push({ key: 'scenery', ratio: '21:9', size: '1K', prompt: `A long horizontal skyline strip for a side-scrolling game background: ${looks.scenery}. Art style: ${look}. Buildings and landscape stand in one continuous row that reaches the left, right and bottom edges, filling only the lower half of the image. The sky area above them is not painted: ${BACK} ${RULE}` });
  if (keys.includes('room')) jobs.push({ key: 'room', ratio: '16:9', size: '1K', prompt: `Background illustration for a point-and-click detective game, no people. ${looks.room}. Art style: ${look}. Straight-on wide view of the whole scene. The top 15% and the bottom 25% contain only plain wall or floor. ${RULE}` });
  say(`${who}가 캐릭터와 배경을 그리는 중`); await run(jobs);
  if (art.backdrop) keys = keys.filter((k) => k !== 'scenery');
  const miss = keys.filter((k) => !art[k]), fatal = problems.some((p) => /키|한도|도구|연결/.test(p));
  if (miss.length && miss.length < keys.length && !fatal) { say('빠진 그림을 다시 그리는 중'); const list = sorted(miss), again = []; for (let i = 0; i < list.length; i += 4) again.push(sheet(list.slice(i, i + 4))); again.push(...jobs.filter((j) => j.key && (miss.includes(j.key) || (j.key === 'textures' && miss.includes('floor'))))); await run(again); }
  return { art, problems };
}

export async function checkKey() {
  const res = await fetch(`${BASE()}/models/${MODEL()}`, { headers: { 'x-goog-api-key': process.env.GEMINI_API_KEY }, signal: AbortSignal.timeout(20000) });
  await lib();
  if (res.ok) return MODEL();
  const data = await res.json().catch(() => ({}));
  throw new Error(String(data.error?.message || res.status).replaceAll(process.env.GEMINI_API_KEY, '***').slice(0, 200));
}

const ORDER = ['player', 'player2', 'enemy', 'enemyb', 'enemy2', 'enemy2b', 'boss', 'boss2', 'enemy3', 'suspect1', 'suspect2', 'suspect3', 'suspect4', 'hand', 'threat', 'item', 'gem', 'bullet', 'propA', 'propB'];
export function partsOf(config) {
  const one = sorted(Object.keys(config.art)), look = STYLE[config.style] || STYLE.cartoon, parts = [];
  for (let i = 0; i < one.length; i += 9) parts.push({ id: String(i / 9 + 1), label: i ? '나머지 그림' : '캐릭터', keys: one.slice(i, i + 9), prompt: `Redraw the attached video game sprite sheet as one new image in a square 1:1 format. Game theme: ${config.topic}. New art style: ${look}, premium quality like a hit mobile game.\n\nKeep the same invisible grid of 3 columns and 3 rows. Keep every subject in the same cell, with the same identity, same facing direction, same pose and similar size, but make each one much more detailed, charming and expressive, with beautiful lighting and materials. Do not add or remove subjects. Empty cells stay empty. Subjects never touch each other.\n\n${BACK} Do not draw grid lines or labels. ${RULE}` });
  if (config.art.scenery) parts.push({ id: 'scenery', label: '먼 배경', keys: ['scenery'], prompt: `Redraw the attached game background strip as one new image in a wide 21:9 format. Game theme: ${config.topic}. New art style: ${look}, richly detailed, with depth and beautiful lighting. Keep the same landscape idea in the lower half of the image, one continuous row reaching the left, right and bottom edges. Do not paint any sky: everything above the landscape is one perfectly flat solid pure magenta color (#FF00FF). Never use magenta in the landscape. ${RULE}` });
  if (config.art.room) parts.push({ id: 'room', label: '사건 현장', keys: ['room'], prompt: `Redraw the attached game scene as one new image in a 16:9 format. Game theme: ${config.topic}. New art style: ${look}, richly detailed, atmospheric lighting. Keep every object at exactly the same position and the same camera view. No people. ${RULE}` });
  return parts;
}
const bytes = (v) => (v.startsWith('data:') ? Buffer.from(v.slice(v.indexOf(',') + 1), 'base64') : Buffer.from(v));
const open = (sharp, v) => sharp(bytes(v), v.startsWith('data:') ? {} : { density: 300 });

export async function sheetOf(config, id) {
  const sharp = await lib(), part = partsOf(config).find((p) => p.id === id); if (!part) throw new Error('없는 그림 묶음이에요.');
  if (id === 'room') return open(sharp, config.art.room).resize(1376, 768, { fit: 'fill' }).png().toBuffer();
  const wide = id === 'scenery', W = wide ? 1792 : 1536, H = wide ? 768 : 1536, list = [];
  if (wide) list.push({ input: await open(sharp, config.art.scenery).resize(W, 333, { fit: 'cover', position: 'bottom' }).png().toBuffer(), left: 0, top: H - 333 });
  else for (const [i, k] of part.keys.entries()) list.push({ input: await open(sharp, config.art[k]).resize(330, 396, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer(), left: (i % 3) * 512 + 91, top: Math.floor(i / 3) * 512 + 58 });
  return sharp({ create: { width: W, height: H, channels: 3, background: '#ff00ff' } }).composite(list).png().toBuffer();
}

export async function applySheet(config, id, buffer) {
  const sharp = await lib(), part = partsOf(config).find((p) => p.id === id); if (!part) throw new Error('없는 그림 묶음이에요.');
  const size = await sharp(buffer).metadata().catch(() => { throw new Error('이미지 파일이 아니에요. PNG나 JPG를 넣어주세요.'); });
  if (size.width < 400) throw new Error('그림이 너무 작아요. 미리보기 말고 원본 크기로 저장한 그림을 넣어주세요.');
  if (id === 'room') return { room: await roomArt(sharp, buffer) };
  const cut = await cutout(sharp, buffer).catch(() => { throw new Error('배경이 자홍색이 아니에요. 제미나이에게 "배경을 단색 #FF00FF로 다시 그려줘"라고 해주세요.'); });
  if (id === 'scenery') return { scenery: await sceneryArt(sharp, cut) };
  const found = boxes(cut, 3, 3), art = {}; for (const [i, k] of part.keys.entries()) if (found[i]) art[k] = await sprite(sharp, cut, found[i], k);
  if (!Object.keys(art).length) throw new Error('그림에서 캐릭터를 찾지 못했어요.');
  return art;
}
