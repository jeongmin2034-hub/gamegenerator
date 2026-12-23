const FONTS = {
  cartoon: 'Bagel Fat One', clay: 'Jua', paper: 'Jua', pixel: 'Do Hyeon', retro: 'Black Han Sans', comic: 'Black Han Sans', neon: 'Gugi', watercolor: 'Gowun Batang', noir: 'Song Myung', doodle: 'Gaegu'
};
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const light = (hex) => { const [r, g, b] = rgb(hex).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const [x, y] = [light(a), light(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
function hsl(hex) {
  const [r, g, b] = rgb(hex), max = Math.max(r, g, b), d = max - Math.min(r, g, b), l = max - d / 2;
  const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l];
}
function hex(h, s, l) {
  const f = (n) => { const k = (n + h / 30) % 12, v = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(v * 255).toString(16).padStart(2, '0'); };
  return `#${f(0)}${f(8)}${f(4)}`;
}
const readable = (color, back, want) => { let [h, s, l] = hsl(color); const step = light(back) < 0.3 ? 0.03 : -0.03; while (contrast(hex(h, s, l), back) < want && l > 0.03 && l < 0.97) l += step; return hex(h, s, l); };

export function theme(config) {
  const ok = (v) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v), p = config.palette || {}, style = FONTS[config.style] ? config.style : 'cartoon';
  const sky = (p.sky || []).filter(ok), sky0 = sky[0] || '#241a52', sky1 = sky[1] || sky0;
  const pool = [sky0, sky1, p.fog, p.road?.[0], p.wall?.[0], p.grass?.[0]].filter(ok), force = (c) => { const [, s, l] = hsl(c); return s * (1 - Math.abs(2 * l - 1)); };
  const accent = ok(config.world?.accent) ? config.world.accent : ok(p.edge) && force(p.edge) > 0.4 ? p.edge : '#FFCF24';
  const strong = pool.reduce((a, b) => (force(b) > force(a) * 1.4 ? b : a)), [h0, s0] = hsl(strong), dull = force(strong) < 0.09, h = dull ? hsl(accent)[0] : h0;
  const pale = ['watercolor', 'paper', 'doodle'].includes(style) || (['cartoon', 'clay'].includes(style) && light(sky0) + light(sky1) > 0.62), s = style === 'noir' ? 0.03 : dull ? 0.14 : Math.min(0.5, Math.max(0.2, s0));
  const bg = hex(h, s, pale ? 0.93 : 0.09), panel = hex(h, s, pale ? 0.985 : 0.155), text = hex(h, pale ? 0.35 : 0.25, pale ? 0.13 : 0.96);
  const point = style === 'noir' ? '#E8E4DA' : accent;
  const vars = {
    bg, panel, text, soft: readable(hex(h, 0.2, pale ? 0.32 : 0.78), panel, 7), line: hex(h, s, pale ? 0.72 : 0.36), accent: point, on: contrast(point, '#101018') > contrast(point, '#ffffff') ? '#101018' : '#ffffff',
    point: readable(point, bg, 4.6), sky0, sky1, ground: ok(p.road?.[0]) ? p.road[0] : hex(h, s, 0.3), font: `'${FONTS[style]}'`
  };
  return { style, genre: config.genre || 'shooting', tone: pale ? 'light' : 'dark', font: FONTS[style].replaceAll(' ', '+'), vars: Object.entries(vars).map(([k, v]) => `--${k}:${v}`).join(';') };
}
