const W = 1280, H = 720;
const esc = (s) => String(s).replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);
const color = (c, d) => (/^#[0-9a-f]{3,8}$/i.test(c || '') ? c : d);
const bytes = (art) => (art.startsWith('data:') ? Buffer.from(art.slice(art.indexOf(',') + 1), 'base64') : Buffer.from(art));

function lines(text, max) {
  const out = [''];
  for (const w of text.split(' ')) { const next = (out.at(-1) + ' ' + w).trim(); if (next.length > max && out.at(-1)) out.push(w); else out[out.length - 1] = next; }
  return out.slice(0, 2);
}

const hasIn = (art) => (k) => typeof art[k] === 'string' && art[k].length > 20;

export async function portraits(config) {
  const { default: sharp } = await import('sharp');
  const art = config.art || {}, has = hasIn(art), out = [];
  const pick = [['protagonist', 'PROTAGONIST', ['player']], ['villain', 'ANTAGONIST', ['boss', 'enemy2', 'enemy']], ['minion', 'MINIONS', ['enemy']], ['place', 'SETTING', ['backdrop', 'scenery']]];
  const used = new Set();
  for (const [name, role, keys] of pick) {
    const key = keys.find((k) => has(k) && !used.has(k)); if (!key) continue; used.add(key);
    const raw = sharp(bytes(art[key]), art[key].startsWith('data:') ? {} : { density: 220 });
    const png = name === 'place' ? await raw.resize(1280, 720, { fit: 'cover' }).flatten({ background: '#ffffff' }).png().toBuffer()
      : await raw.resize(860, 860, { fit: 'inside', kernel: 'lanczos3' }).toBuffer().then((b) => sharp({ create: { width: 1024, height: 1024, channels: 3, background: '#ffffff' } }).composite([{ input: b }]).png().toBuffer());
    const who = (config.characters || []).find((c) => c.art === key);
    out.push({ file: name + '.png', role, png, text: [config.looks?.[key], who && `(${who.name}: ${who.desc})`].filter(Boolean).join(' ') });
  }
  return out;
}

export async function cover(config) {
  const { default: sharp } = await import('sharp');
  const art = config.art || {}, sky = config.palette?.sky || [], layers = [], has = hasIn(art);
  const back = ['backdrop', 'room', 'scenery'].find(has), villain = ['boss', 'enemy2', 'enemy', 'threat'].find(has);
  const base = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="g" x2="0" y2="1"><stop stop-color="${color(sky[0], '#2A1760')}"/><stop offset="1" stop-color="${color(sky[1], '#6B3FA8')}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#g)"/></svg>`);
  if (back) layers.push({ input: await sharp(bytes(art[back])).resize(W, H, { fit: 'cover' }).png().toBuffer(), left: 0, top: 0 });
  const put = async (key, w, h, x, floor) => {
    if (!has(key)) return;
    const { data, info } = await sharp(bytes(art[key]), art[key].startsWith('data:') ? {} : { density: 220 }).resize(w, h, { fit: 'inside' }).png().toBuffer({ resolveWithObject: true });
    layers.push({ input: data, left: Math.round(x - info.width / 2), top: Math.max(0, floor - info.height) });
  };
  if (villain) await put(villain, 560, 600, 900, 690);
  await put('player', 380, 400, 330, 560);
  const title = lines(config.title, 19), y = 668 - (title.length - 1) * 76, line = esc(String(config.tagline || '').slice(0, 44));
  layers.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><defs><linearGradient id="d" x2="0" y2="1"><stop offset=".5" stop-color="#120A30" stop-opacity="0"/><stop offset="1" stop-color="#120A30" stop-opacity=".95"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#d)"/><g font-family="Malgun Gothic, Noto Sans CJK KR, sans-serif" fill="#fff" stroke="#120A30" paint-order="stroke" stroke-linejoin="round">${title.map((t, i) => `<text x="60" y="${y - 28 + i * 76}" font-size="66" font-weight="800" stroke-width="10">${esc(t)}</text>`).join('')}<text x="62" y="690" font-size="26" stroke-width="6">${line}</text></g></svg>`), left: 0, top: 0 });
  return sharp(base).composite(layers).png({ compressionLevel: 9, palette: false }).toBuffer();
}
