import readline from 'node:readline';

const A = `xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 240' width='200' height='240'`;
const G = `<g stroke='#1B1D2E' stroke-width='5' stroke-linejoin='round' stroke-linecap='round'>`;
const player = `<svg ${A}>${G}<rect x='72' y='190' width='24' height='40' rx='10' fill='#E9EEF8'/><rect x='104' y='190' width='24' height='40' rx='10' fill='#C9D2E6'/><rect x='66' y='216' width='34' height='18' rx='8' fill='#FF7A2F'/><rect x='100' y='216' width='34' height='18' rx='8' fill='#FF7A2F'/><rect x='42' y='126' width='26' height='54' rx='13' fill='#F7F9FF'/><rect x='132' y='126' width='26' height='54' rx='13' fill='#C9D2E6'/><rect x='58' y='114' width='84' height='86' rx='24' fill='#F7F9FF'/><rect x='66' y='122' width='68' height='66' rx='10' fill='#E8362F'/><path d='M66 142h68' fill='none'/><circle cx='100' cy='164' r='17' fill='#FFF3D6'/><path d='M92 170c0-14 16-14 16-2-6-4-10 0-16 2z' fill='#3FAE5A' stroke-width='3'/><path d='M84 200l-8 16h20zM116 200l-8 16h20z' fill='#FFC928'/><circle cx='100' cy='68' r='56' fill='#F7F9FF'/><path d='M50 78c8 40 92 40 100 0-10 16-90 16-100 0z' fill='#C9D2E6'/><rect x='88' y='6' width='24' height='14' rx='6' fill='#FF7A2F'/><path d='M74 40c8-10 22-12 32-10' stroke='#FFFFFF' fill='none'/><path d='M100 6V-6' fill='none'/><rect x='34' y='56' width='16' height='30' rx='8' fill='#FF7A2F'/><rect x='150' y='56' width='16' height='30' rx='8' fill='#FF7A2F'/></g></svg>`;
const enemy = `<svg ${A}>${G}<path d='M70 180c-6 24-26 20-24 46M100 184c0 20-8 26 0 46M130 180c6 24 26 20 24 46' fill='none' stroke-width='13'/><path d='M70 180c-6 24-26 20-24 46M100 184c0 20-8 26 0 46M130 180c6 24 26 20 24 46' fill='none' stroke='#5BD66B' stroke-width='6'/><path d='M100 60c46 0 66 34 62 74-4 38-30 56-62 56s-58-18-62-56c-4-40 16-74 62-74z' fill='#5BD66B'/><path d='M132 72c24 18 34 60 14 92-10 14-24 22-40 24 26-28 34-74 26-116z' fill='#35A94C' stroke='none'/><path d='M70 66L52 26M130 66l18-40' fill='none'/><circle cx='50' cy='22' r='11' fill='#FF6FB5'/><circle cx='150' cy='22' r='11' fill='#FF6FB5'/><circle cx='100' cy='110' r='31' fill='#FFFFFF'/><circle cx='100' cy='114' r='15' fill='#1B1D2E' stroke='none'/><circle cx='106' cy='107' r='5' fill='#FFFFFF' stroke='none'/><path d='M68 84l54-10' stroke-width='9'/><path d='M74 156c16 14 36 14 52 0-6 22-46 22-52 0z' fill='#8C2433'/><path d='M84 160l6 8 6-6M104 162l6 6 6-8' fill='#FFFFFF' stroke-width='3'/></g></svg>`;
const boss = `<svg ${A}>${G}<path d='M50 130C10 160 12 200 4 228c30-6 42 4 58-6 22 12 54 12 76 0 16 10 28 0 58 6-8-28-6-68-46-98z' fill='#7B2FD0'/><rect x='46' y='118' width='108' height='96' rx='34' fill='#2F8F4A'/><path d='M120 120c22 4 34 18 34 42v18c0 22-12 34-34 34 14-26 14-68 0-94z' fill='#1F6B35' stroke='none'/><circle cx='100' cy='166' r='26' fill='#FFC928'/><path d='M88 166h24M100 154v24' fill='none'/><path d='M100 20c50 0 74 30 72 66-2 34-32 50-72 50S30 120 28 86c-2-36 22-66 72-66z' fill='#5BD66B'/><path d='M150 34c26 24 26 76-8 94 12-30 14-64 8-94z' fill='#35A94C' stroke='none'/><path d='M44 34L38-2l24 16L100-10l38 24 24-16-6 36c-30-14-82-14-112 0z' fill='#FFC928'/><circle cx='100' cy='10' r='7' fill='#E8362F'/><circle cx='62' cy='78' r='19' fill='#FFFFFF'/><circle cx='138' cy='78' r='19' fill='#FFFFFF'/><circle cx='100' cy='66' r='21' fill='#FFFFFF'/><circle cx='66' cy='82' r='8' fill='#E8362F' stroke='none'/><circle cx='134' cy='82' r='8' fill='#E8362F' stroke='none'/><circle cx='100' cy='70' r='9' fill='#E8362F' stroke='none'/><path d='M58 106c26 16 58 16 84 0-6 34-78 34-84 0z' fill='#5A1024'/><path d='M66 110l8 12 8-8 8 11 10-9 10 9 8-11 8 8 8-12' fill='#FFFFFF' stroke-width='3'/></g></svg>`;
const threat = `<svg ${A}>${G}<path d='M100 52l24 30 38-6-8 38 30 24-36 16 2 40-36-14-28 28-16-36-40 2 14-36-28-28 38-14-2-38 36 14z' fill='#A4F13B'/><circle cx='100' cy='130' r='34' fill='#6CC51F'/><circle cx='88' cy='124' r='7' fill='#1B1D2E'/><circle cx='114' cy='124' r='7' fill='#1B1D2E'/><path d='M84 146c10-9 22-9 32 0' fill='none'/></g></svg>`;
const bullet = `<svg ${A}><g stroke='#1B1D2E' stroke-width='8' stroke-linejoin='round'><path d='M100 14c44 40 52 92 34 150-8 40-14 56-34 62-20-6-26-22-34-62C48 106 56 54 100 14z' fill='#FFE9A8'/><path d='M100 14c30 30 46 60 44 96-20-14-30 12-44-4-14 16-24-10-44 4C54 74 70 44 100 14z' fill='#E8362F'/><path d='M100 110v104' fill='none' stroke='#F4C25A'/></g></svg>`;
const item = `<svg ${A}>${G}<ellipse cx='100' cy='150' rx='72' ry='66' fill='#8A4B2C'/><path d='M140 100c40 26 40 86 0 108 16-34 16-76 0-108z' fill='#643219' stroke='none'/><rect x='52' y='72' width='96' height='24' rx='10' fill='#A65F38'/><rect x='66' y='54' width='68' height='22' rx='10' fill='#8A4B2C'/><circle cx='100' cy='152' r='32' fill='#FFF3D6'/><path d='M84 168c-4-34 34-38 34-8-14-10-22 4-34 8z' fill='#E8362F'/><path d='M60 122c4-10 10-16 18-20' stroke='#D99A6C' fill='none'/></g></svg>`;
const propA = `<svg ${A}>${G}<path d='M30 232c-8-40 16-76 60-78 50-4 82 30 78 78z' fill='#8E7BC9'/><path d='M130 164c30 12 42 40 38 68h-46c14-20 16-46 8-68z' fill='#6A58A6' stroke='none'/><circle cx='78' cy='196' r='14' fill='#6A58A6'/><circle cx='120' cy='212' r='9' fill='#6A58A6'/><path d='M70 156L52 96l22-30 22 26-8 62zM112 156l-4-44 20-24 18 22-14 50z' fill='#5FE1FF'/><path d='M74 66v88M128 88l-6 66' fill='none' stroke='#FFFFFF' stroke-width='4'/></g></svg>`;
const propB = `<svg ${A}>${G}<path d='M92 232V90h16v142' fill='#C9D2E6'/><rect x='78' y='216' width='44' height='17' rx='6' fill='#8C93A8'/><rect x='38' y='30' width='124' height='66' rx='16' fill='#E8362F'/><rect x='50' y='42' width='100' height='42' rx='9' fill='#FFF3D6'/><path d='M66 63h48M100 50l18 13-18 13' fill='none' stroke='#E8362F' stroke-width='8'/><circle cx='100' cy='18' r='9' fill='#FFC928'/></g></svg>`;
const domes = [[60, 150, 80], [330, 110, 60], [560, 190, 104], [860, 120, 66], [1080, 170, 92]].map(([x, w, h]) => `<path d='M${x} 260v-${h * 0.5}a${w / 2} ${h} 0 0 1 ${w} 0v${h * 0.5}z' fill='#5B4B9E'/><path d='M${x + w * 0.6} ${260 - h * 1.35}a${w / 2} ${h} 0 0 1 ${w * 0.4} ${h * 0.85}v${h * 0.5}h-${w * 0.3}z' fill='#463A80'/>` + [0, 1, 2, 3].map((i) => `<rect x='${x + 16 + i * (w - 44) / 3}' y='${240 - h * 0.5}' width='13' height='18' rx='5' fill='#FFD35C'/>`).join('')).join('');
const scenery = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1400 260' width='1400' height='260'><circle cx='250' cy='74' r='58' fill='#FF9A5C'/><path d='M206 36a58 58 0 0 1 98 60 74 74 0 0 1-98-60z' fill='#FFC08A'/><ellipse cx='250' cy='78' rx='104' ry='17' fill='none' stroke='#FFE0B0' stroke-width='9' transform='rotate(-14 250 78)'/><circle cx='980' cy='62' r='34' fill='#7FD6C8'/><circle cx='968' cy='52' r='8' fill='#5DB5A8'/><circle cx='992' cy='74' r='6' fill='#5DB5A8'/><path d='M0 260V190l90-44 80 40 110-60 120 66 90-34 130 40 120-70 110 60 100-34 130 50 110-62 100 48 110 0v70z' fill='#4A3F86'/><path d='M660 260V120l26-50 26 50v140z' fill='#E9EEF8'/><path d='M686 70l26 50v140h-22z' fill='#B9C4DC'/><path d='M660 200l-22 60h22zM712 200l22 60h-22z' fill='#E8362F'/><circle cx='686' cy='140' r='10' fill='#5FE1FF'/>${domes}</svg>`;

const game = {
  title: '우주 김치 특급배달', tagline: '익기 전에 도착하라. 은하계에서 제일 매운 60초.',
  art: { player, enemy, boss, threat, bullet, item, scenery, propA, propB },
  words: { boss: '외계 대왕 먹보', bossIn: '대왕 먹보가 냄새를 맡았다!', bossDown: '배달 완료!', hurt: '김치 샌다!', power: '묵은지 파워!', win: '문 앞에 두고 갑니다', lose: '배달 사고 발생', again: '스페이스를 눌러 재배달' },
  palette: { sky: ['#0B0A2E', '#6B3FA8'], grass: ['#5C4C9C', '#554592'], path: ['#A99BDA', '#9D8ED1'], road: ['#3B3270', '#352C66'], edge: '#5FE1FF', fog: '#7A4DB8' },
  tune: { lives: 3, time: 60, speed: 1, bossHp: 45 },
  story: '은하계에서 가장 맛있는 김치를 싣고 달리는 배달원 복동이. 뚜껑 틈으로 새어 나간 냄새가 외계인들을 깨우고 말았어요. 김치가 다 익기 전에 문 앞까지 도착해야 해요.', goal: '60초 동안 목숨 3개를 지키며 버티면 배달 성공이에요.', tips: ['김칫독이 보이면 먼저 먹어요.', '보스가 나오면 좌우로 계속 움직여요.', '스페이스를 누른 채로 두면 계속 던져요.'],
  features: [{ title: '배추로 외계인 격퇴', desc: '냄새를 맡고 몰려온 외계인에게 배추를 던져요.' }, { title: '묵은지 파워', desc: '김칫독을 먹으면 배추가 세 갈래로 나가요.' }, { title: '대왕 먹보 등장', desc: '김치를 통째로 노리는 마지막 손님이에요.' }],
  characters: [{ art: 'player', name: '배달원 복동이', desc: '배달 별점 5.0의 자존심' }, { art: 'enemy', name: '킁킁이', desc: '3광년 밖 김치 냄새도 맡는다' }, { art: 'boss', name: '대왕 먹보', desc: '밥은 이미 해놨다' }],
  hooks: `({ onStart(g) { g.ripe = 0; }, onUpdate(g, dt) { if (g.t > 15 && g.ripe < 1) { g.ripe = 1; g.pop(0, 0.5, '김치가 익기 시작했다!', '#FFD43B', 44); g.items.push({ x: 0, y: 1 }); } if (g.t > 28 && g.ripe < 2) { g.ripe = 2; g.pop(0, 0.5, '냄새가 새고 있다!', '#A4F13B', 44); g.shake = 0.5; } } })`,
  applied: ['주제에 맞는 캐릭터 3명과 우주 배경', '15초, 28초에 김치가 익는 특별 규칙'], skipped: []
};

const FREE = `{
  time: 90, scale: 1.2, keys: [['← → · 마우스', '움직이기'], ['스페이스', '공 쏘기']],
  init(g) { const b = []; for (let r = 0; r < 5; r++) for (let c = 0; c < 10; c++) b.push({ x: 92 + c * 86, y: 120 + r * 38, k: r % 4, hp: r === 0 ? 2 : 1 }); g.s = { x: 480, b, ball: { x: 480, y: 430, vx: 0, vy: 0 } }; },
  step(g, dt) {
    const s = g.s, q = s.ball, K = g.keys, k = HanGame.kit; let d = (K.ArrowRight ? 1 : 0) - (K.ArrowLeft ? 1 : 0); if (g.moved) s.x = g.mx; if (g.auto) d = k.clamp((q.x - s.x) / 20, -1, 1); s.x = k.clamp(s.x + d * 620 * dt, 80, 880);
    if (!q.vy) { q.x = s.x; q.y = 440; if (g.tap.Space || g.tap.mouse || g.auto) { q.vx = g.rnd(-180, 180); q.vy = -430 * g.hard.pace; g.beep(500, 0.1, 'triangle', 900, 0.06); } return; }
    q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < 20 || q.x > 940) { q.vx = Math.abs(q.vx) * (q.x < 20 ? 1 : -1); } if (q.y < 90) q.vy = Math.abs(q.vy);
    if (q.vy > 0 && q.y > 448 && q.y < 480 && Math.abs(q.x - s.x) < 84) { q.vy = -Math.abs(q.vy) * 1.02; q.vx = (q.x - s.x) * 5; g.combo = 0; g.beep(320, 0.07, 'triangle', 500, 0.05); }
    if (q.y > 560) { g.safe = 0; g.hurt(q.x, 500); q.vy = 0; }
    const h = s.b.find((o) => Math.abs(o.x - q.x) < 52 && Math.abs(o.y - q.y) < 27); if (h) { h.hp--; q.vy *= -1; g.shake = 0.2; g.burst(h.x, h.y, 14, ['#FFD43B', '#FF5A5F', '#FFFFFF']); g.add(80, h.x, h.y); if (h.hp <= 0) s.b.splice(s.b.indexOf(h), 1); g.beep(600 + g.combo * 30, 0.08, 'square', 300, 0.04); }
    if (!s.b.length) { g.score += 3000; if (g.auto) g.mod.init(g); else g.finish(); }
  },
  draw(g, c, P) {
    const s = g.s; g.backdrop(c, P, 380, g.clock * 10); c.fillStyle = P.path[0]; c.fillRect(-40, 380, 1040, 220); g.gray(c);
    s.b.forEach((o) => { c.fillStyle = ['#FF5A5F', '#FFD43B', '#5BD66B', '#4DB6FF'][o.k]; c.strokeStyle = '#1B1D2E'; c.lineWidth = 4; c.beginPath(); c.roundRect(o.x - 39, o.y - 15, 78, 30, 8); c.fill(); c.stroke(); });
    c.fillStyle = g.world.accent; c.beginPath(); c.roundRect(s.x - 78, 456, 156, 20, 10); c.fill(); c.stroke(); g.spr(c, 'studentSide', s.x, 540, 80); g.glow(c, s.ball.x, s.ball.y, 60, g.world.accent, 0.7); g.spr(c, 'pencil', s.ball.x, s.ball.y + 22, 46, { shadow: 0, rot: g.clock * 8 });
  },
  hud(g) { g.text('남은 벽돌 ' + g.s.b.length, 28, 120, 22); }
}`;
const words = (text, r) => (/그림은 제미나이가 그려/.test(text) && r.art ? { ...r, art: Object.fromEntries([...Object.keys(r.art), ...(/장르: mystery/.test(text) ? ['suspect1', 'suspect2', 'suspect3', 'room', 'backdrop', 'floor', 'side', 'wall', 'soil'] : ['enemy2', 'gem', 'backdrop', 'floor', 'side', 'wall', 'soil'])].map((k) => [k, `FAKE ${k} a chubby space courier with a red apron`])) } : r);
const send = (m) => process.stdout.write(JSON.stringify({ jsonrpc: '2.0', ...m }) + '\n');
let n = 0, last = '';
const pending = new Map();
async function prompt(id, { sessionId, prompt: content }) {
  const text = content[0].text;
  let reply;
  const engine = text.match(/## 추가할 기능\n\n(.+)/)?.[1] || (text.startsWith('적용하지 못했어') ? last : '');
  if (engine) {
    last = engine;
    const line = '      if (race) this.race(dt, run, pace); else this.shoot(dt, pace);';
    const code = engine === '고장' ? '      this.none.x = 1;' : engine === '무한' ? '      while (true) {}' : `      this.dash = Math.max(0, (this.dash || 0) - dt);\n      if (K.ArrowUp && !this.dash) { this.dash = 1; this.safe = 0.4; this.px = clamp(this.px + Math.sign(this.vx) * 0.5, -1, 1); this.pop(this.px, 0.05, '대시!', '#5FE1FF', 34); }`;
    reply = `<<<<<<< FIND\n${line}\n=======\n${code}\n${line}\n>>>>>>> REPLACE`;
  } else if (text.startsWith('연결 확인')) {
    globalThis.late = (globalThis.late ?? Number(process.env.FAKE_LATE || 0)) - 1; reply = globalThis.late >= 0 ? 'NO' : 'YES';
  } else if (text.startsWith('참고 그림 올리기')) {
    const files = JSON.parse(text.match(/files: (\[.*\])/)[1]);
    if (process.env.FAKE_UPLOAD) send({ method: 'session/update', params: { sessionId, update: { sessionUpdate: 'tool_call_update', toolCallId: 't1', status: 'completed', content: [{ type: 'content', content: { type: 'text', text: files.map((f, i) => `- id: curl -X PUT -H "Content-Type: image/png" --data-binary @${f.filename} '${process.env.FAKE_UPLOAD}/user/0000000${i}-1111-2222-3333-444444444444.png?X=1&Y=2'. Run`).join('\n') } }] } } });
    reply = 'DONE';
  } else if (text.startsWith('참고 그림 확인')) { reply = 'OK';
  } else if (text.includes('generate_image로')) {
    reply = { images: [...text.matchAll(/## 그림 (\d+) \(model \S+, aspect_ratio (\S+), resolution/g)].map((m, i) => ({ index: i, url: process.env.FAKE_IMAGE ? `${process.env.FAKE_IMAGE}/${m[2].replace(':', 'x')}/${(text.split(`## 그림 ${i} `)[1] || '').split('## 그림')[0].match(/Cell \d+/g)?.length || 1}.png` : '', error: process.env.FAKE_IMAGE ? '' : '힉스필드 연결 안 됨' })) };
  } else if (text.includes('이미 만든 게임의 그림을')) {
    reply = { art: Object.fromEntries(text.match(/영어 설명만 써줘: (.+)/)[1].split(', ').map((k) => [k, `FAKE ${k} a chubby space courier`])) };
  } else if (text.includes('generate_video')) {
    if (process.env.FAKE_DUMP) (await import('node:fs')).writeFileSync(process.env.FAKE_DUMP, text);
    const allowed = [];
    for (const toolCall of [{ title: 'rm -rf generate_video', kind: 'execute' }, { title: 'write file', kind: 'edit' }, { title: 'higgsfield/generate_video', kind: 'other' }]) {
      const pid = 'p' + ++n;
      const answer = new Promise((r) => pending.set(pid, r));
      send({ id: pid, method: 'session/request_permission', params: { sessionId, toolCall, options: [{ optionId: 'yes', kind: 'allow_once' }, { optionId: 'no', kind: 'reject_once' }] } });
      allowed.push((await answer).outcome.optionId);
    }
    reply = { prompt: text.includes('이미 완성한 프롬프트') ? 'reused '.repeat(100) : 'practice '.repeat(100), videoUrl: '', error: '연습 모드라서 영상은 만들지 않아요. [' + (text.match(/영상 1개만 만들어\. (.*?), duration/) || [])[1] + ']' + (allowed.join() === 'no,no,yes' ? '' : ' 권한 검사 실패: ' + allowed) };
  } else if (text.includes('수정 요청:')) {
    const ask = text.split('수정 요청:')[1].split('\n')[0];
    if (/대시|고장|무한/.test(ask)) reply = { engine: /고장/.test(ask) ? '고장' : /무한/.test(ask) ? '무한' : '위쪽 방향키로 짧게 대시', applied: [], skipped: [] };
    else if (/훅오류/.test(ask)) reply = { hooks: '({ onUpdate(g) { g.nothing.x = 1; } })', applied: ['오류'], skipped: [] };
    else if (/레벨/.test(ask)) reply = { levels: { label: '김치력', need: 2, grow: 1.2, rewards: [{ text: '배추 +1', gun: { count: 1 } }, { text: '공격력 UP', gun: { power: 1, size: 0.3 } }, { text: '연사 UP', gun: { rate: 0.3 } }] }, applied: ['레벨업 추가'], skipped: [] };
    else reply = /목숨/.test(ask) ? { tune: { lives: 5 }, applied: ['목숨 3개 → 5개'], skipped: [] } : /친구|2인/.test(ask) ? { applied: [], skipped: ['2인 플레이는 아직 지원하지 않아요'] } : { tune: { speed: 1.25 }, words: { hurt: '앗 매워!' }, applied: ['전체 속도 25% 증가', '맞았을 때 대사 변경'], skipped: [] };
  } else reply = /장르: free/.test(text) ? '```json\n' + JSON.stringify(words(text, { ...game, title: '김치 벽돌깨기', hooks: '' })) + '\n```\n\n```js\n' + FREE + '\n```' : words(text, /이미지 생성에 실패/.test(text) ? { art: game.art } : game);
  const out = typeof reply === 'string' ? reply : '```json\n' + JSON.stringify(reply) + '\n```';
  for (let i = 0; i < out.length; i += 1200) {
    send({ method: 'session/update', params: { sessionId, update: { sessionUpdate: 'agent_message_chunk', content: { type: 'text', text: out.slice(i, i + 1200) } } } });
    await new Promise((r) => setTimeout(r, 60));
  }
  send({ id, result: { stopReason: 'end_turn' } });
}
readline.createInterface({ input: process.stdin }).on('line', (l) => {
  const m = JSON.parse(l);
  if (m.method === 'initialize') send({ id: m.id, result: { protocolVersion: 1, agentCapabilities: {} } });
  else if (m.method === 'session/new') send({ id: m.id, result: { sessionId: 's' + ++n } });
  else if (m.method === 'session/prompt') prompt(m.id, m.params);
  else if (pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id); }
});
