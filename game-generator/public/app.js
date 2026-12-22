const $ = (id) => document.getElementById(id);
const make = (tag, props = {}, ...kids) => { const el = Object.assign(document.createElement(tag), props); el.append(...kids); return el; };
async function api(url, body) {
  const res = await fetch('/api/' + url, body === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }).catch(() => { throw new Error('서버가 꺼져 있어요. 터미널에서 npm start를 실행해주세요.'); });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}
async function wait(id, say) {
  const start = Date.now();
  for (;;) {
    const s = await api('jobs/' + id);
    if (s.status === 'done') return s.result;
    if (s.status === 'fail') throw new Error(s.message);
    say(`${s.message} (${Math.round((Date.now() - start) / 1000)}초)`);
    await new Promise((r) => setTimeout(r, 800));
  }
}
function status(el, text, fail) { el.hidden = !text; el.textContent = text || ''; el.classList.toggle('fail', !!fail); }
