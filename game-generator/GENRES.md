장르별 안내. 서버가 고른 장르의 부분만 AI에게 보내.

# shooting (슈팅)

기본 장르. AGENT.md의 play, events, levels를 모두 쓸 수 있어.

# racing (레이싱)

world와 events의 world만 적용돼. play와 levels는 쓰지 않아.

# survivor (서바이버라이크)

사방에서 몰려오는 적을 자동 공격으로 버티고, 레벨이 오르면 강화 3개 중 하나를 골라. 57% 지점에 보스가 나와.
- play와 levels는 쓰지 않아. world, events의 world와 say, tune, hooks는 쓸 수 있어.
- tune: time 90 정도, lives 3~5, bossHp 45 안팎.
- enemy2(빠른 적)와 enemy3(크고 느린 적)도 꼭 그려. player는 오른쪽을 보는 옆모습.
- bullet은 위를 향한 칼날이나 투사체. 회전 칼날에도 같은 그림을 써.
- data.upgrades에 강화 이름을 주제에 맞게 지어. 각 10자 이내.
  "data": { "upgrades": { "bolt": "", "orbit": "", "nova": "", "chain": "", "mine": "", "power": "", "rate": "", "speed": "", "magnet": "", "heal": "" } }
  순서대로 추적 탄환, 회전 칼날, 충격파, 번개, 지뢰, 공격력, 공격 속도, 이동 속도, 자석, 회복이야.
- hooks에서 g.s가 상태야: g.s.x, g.s.y 주인공 위치(픽셀), g.s.es 적 목록, g.s.lv 강화 단계.

# fps (1인칭 FPS)

미로 같은 경기장을 1인칭으로 돌아다니며 쏘는 게임. 보스를 잡으면 이겨.
- play와 levels는 쓰지 않아. world, tune, hooks는 쓸 수 있어. 벽 무늬는 ground를 따라가(metal, neon, tiles는 기계 벽, wood는 판자, 나머지는 벽돌). 벽 색은 palette.wall 첫 번째 색.
- tune: time 90 정도, lives 5, bossHp 45 안팎.
- enemy, enemy2, enemy3, boss는 앞모습. hand를 꼭 그려: 화면 오른쪽 아래에 보이는 손과 무기, 왼쪽 위를 향하게. player는 소개 페이지에만 나와.
- hooks에서 g.s가 상태야: g.s.es 적 목록, g.s.x, g.s.y, g.s.a 위치와 보는 방향. g.boost는 연사 시간.

# fighting (격투)

1대1 대결 3판. 상대는 enemy, enemy2, boss 순서. 주먹, 발차기, 점프 공격, 방어, 필살기가 있어.
- play와 levels는 쓰지 않아. tune.lives는 다시 도전할 수 있는 횟수, time은 180.
- enemy2를 꼭 그려. player는 오른쪽을 보는 옆모습, enemy, enemy2, boss는 왼쪽을 보는 옆모습.
- 때리는 자세도 그려주면 훨씬 멋져: player2(주인공 공격 자세), enemyb, enemy2b, boss2(상대 공격 자세). 적어도 player2와 boss2는 그려.
- bullet은 주인공 필살기, threat은 상대 필살기. characters는 player, enemy, boss.
- "data": { "special": "필살기 외침", "rivals": ["첫 상대 이름", "두 번째 상대 이름"] }

# platformer (플랫포머)

오른쪽으로 달리고 점프하며 깃발까지 가는 게임. 적은 밟아서 잡고, 끝에 보스가 있어. 맵은 엔진이 만들어.
- play와 levels는 쓰지 않아. tune: time 120, lives 5, speed 1.
- player는 오른쪽을 보는 옆모습, enemy와 enemy2와 boss는 왼쪽을 보는 옆모습. enemy2는 빠른 적이고 꼭 그려.
- gem을 꼭 그려(모으는 물건). item은 무적이 되는 물건. propA와 propB는 배경 장식.
- world는 day, sunset, night 등 무엇이든 좋아.

# puzzle (퍼즐)

조각 3개를 맞추면 상대가 피해를 입는 퍼즐 배틀. 상대는 enemy, enemy2, boss 순서.
- play와 levels는 쓰지 않아. tune: time 120, lives 3~5, bossHp 45 안팎.
- tile1~tile6을 꼭 그려: 서로 확실히 다른 모양의 단순한 물건 6개. 배경 조각 색은 순서대로 빨강, 노랑, 파랑, 초록, 보라, 주황이라 겹치지 않는 색으로 그려.
- enemy2도 꼭 그려. player는 오른쪽을 보는 옆모습. bullet은 맞췄을 때 날아가는 것, threat은 상대가 던지는 것.
- "data": { "waves": ["첫 상대 등장 말", "두 번째 상대 등장 말"] }

# mystery (추리)

현장에서 단서를 찾고, 용의자를 심문하고, 범인과 결정적 증거를 고르는 게임. 사건은 네가 써. 그림보다 **사건의 논리**가 가장 중요해.
- play, levels, events는 쓰지 않아. tune: time 240, lives 3.
- 그림: player(탐정), scenery(창밖 풍경), suspect1~4(용의자, 앞모습, 표정과 소품으로 개성). room을 꼭 그려: 사건 현장 전체, viewBox 0 0 960 540, 위쪽 90px와 아래 130px는 글상자에 가려져.
- 필요 없는 그림(enemy, boss, threat, bullet, item, propA, propB)은 빼. characters의 art는 player, player, player로 두지 말고 순서대로 "suspect1", "suspect2", "suspect3"로 써.
- "data": { "case": { "intro": "사건 개요 2~3문장", "question": "범인은 누구인가?", "suspects": [ { "name": "이름", "role": "역할", "hello": "첫마디", "talks": [ { "q": "질문", "a": "대답" }, { "q": "단서를 보여준다", "need": 0, "a": "흔들리는 대답", "gives": "새로 알게 된 사실 한 줄" } ] } ], "clues": [ { "name": "단서 이름", "desc": "살펴본 설명", "x": 0.24, "y": 0.62 } ], "culprit": 2, "proof": 2, "truth": "진상 3문장" } }
- suspects는 3명(최대 4), talks는 각각 3개(최대 4), clues는 3~5개. need, culprit, proof는 0부터 세는 번호.
- clue의 x는 화면 가로 비율, 화면 y좌표는 90 + y * 300. room 그림의 그 자리에 단서 물건을 실제로 그려.
- 질문은 22자, 대답은 90자, intro와 truth는 150자 이내.
- 논리 규칙: 범인의 말에는 단서와 어긋나는 거짓이 하나 있어야 해. 나머지 용의자는 의심스럽지만 단서나 증언으로 결백이 풀려야 해. proof는 범인만 설명되는 증거여야 해. 글만 읽고 풀 수 있는지 스스로 풀어보고 답해.
- 피해가 잔인하지 않은 사건으로 해(사라진 물건, 장난, 속임수).

# rhythm (리듬)

네 줄에서 내려오는 화살표를 박자에 맞춰 누르는 게임. 음악과 박자는 엔진이 만들어.
- play와 levels는 쓰지 않아. tune: time 60, lives 5. events로 분위기를 2~3번 바꿔.
- player는 왼쪽에서, boss는 오른쪽에서 춤을 춰. 마이크, 악기, 춤 소품으로 개성을 줘.
- "data": { "bpm": 124 } 80~170. 신나는 주제는 빠르게.

# free (자유 장르)

정해진 규칙이 없어. **게임 규칙과 화면을 네가 직접 코드로 만들어.** 사용자가 적은 장르를 그대로 살려. 예: 타워 디펜스, 벽돌깨기, 방탈출, 요리, 카드 배틀, 낚시, 스도쿠, 턴제 RPG, 비주얼 노벨, 잠입.

답은 블록 두 개야. 먼저 ```json, 다음에 ```js.
- json: 위 형식 그대로. art는 게임에 필요한 것만 그려. player는 꼭 그려. 다른 그림은 enemy, enemy2, enemy3, boss, threat, bullet, item, gem, scenery, propA, propB, tile1~6, extra1~4 이름을 써. play, levels, engine은 쓰지 않아.
- js: 아래 모양의 객체 하나. 세미콜론이나 변수 선언 없이 ( 없이 { 로 시작해도 돼.

{
  time: 90,
  scale: 1,
  keys: [['방향키', '이동'], ['스페이스', '행동']],
  init(g) { g.s = { /* 모든 상태 */ }; },
  step(g, dt) { /* 매 순간 계산 */ },
  draw(g, c, P) { /* 960x540 그리기 */ },
  hud(g, c) { /* 점수판 위에 덧그릴 글자와 막대 */ }
}

## 규칙

- 화면은 960x540. 상태는 전부 g.s에 넣고 init에서 다시 만들어.
- 점수(왼쪽 위), 시간 막대(가운데 위), 하트(오른쪽 위), 시작 화면, 결과 화면은 엔진이 그려. 화면 위 80px는 비워둬. 직접 그리고 싶으면 ownHud: true.
- 제한 시간이 없으면 untimed: true. 시간이 끝나면 지는 게임이면 lose: true. 아니면 시간이 끝났을 때 버틴 것으로 이겨.
- 이기면 g.finish(). 지면 g.lives = 0; g.finish(). 맞으면 g.hurt(x, y)가 하트를 줄이고 다 떨어지면 끝내줘.
- scale은 등급 기준. 잘했을 때 score * scale이 12000쯤 되게 맞춰.
- g.auto가 참이면 소개 화면이라 사람이 없어. **스스로 그럴듯하게 플레이하는 코드를 꼭 넣고**, 끝나면 g.mod.init(g)로 다시 시작해.
- 키보드만으로도, 마우스만으로도 할 수 있으면 가장 좋아.
- 난수는 g.rnd()(0~1), g.rnd(최대), g.rnd(최소, 최대)를 써.
- 목록은 계속 쌓이지 않게 지우고, while은 반드시 끝나게 해.
- document, window, fetch, setTimeout, 외부 주소는 쓰지 마.
- 게임답게 만들어: 처음 5초 안에 재미있는 일이 생기고, 점점 어려워지고, 이기는 조건과 지는 조건이 분명하고, 행동마다 소리와 파편과 흔들림이 있게. 150~350줄 정도로.
- 조작 설명이 없어도 알 수 있게 하고, 고를 수 있는 것은 강조해서 보여줘.

## 쓸 수 있는 것

- 입력: g.keys.ArrowLeft, ArrowRight, ArrowUp, ArrowDown, Space, KeyX(Shift도), KeyZ, KeyC, Enter, Digit1~5, mouse가 눌려 있으면 참. g.tap에 같은 이름이 있으면 이번에 막 눌린 것. WASD는 방향키로 들어와. g.mx, g.my 마우스 위치, g.moved 마우스가 움직였는지.
- 상태: g.t 지난 시간, g.clock 그리기용 시간, g.score, g.combo, g.lives, g.hard(difficulty 배율: pace 속도 .82/1/1.14, fire 간격 1.45/1/.76, boss 체력 .7/1/1.3, foes -1/0/1), g.tune, g.world.accent, g.cfg.data.
- 효과: g.add(점수, x, y, '글자') 콤보 점수, g.pop(x, y, '글자', '#색', 크기), g.burst(x, y, 개수, ['#색'], 세기), g.shake = 0~1.3, g.stop = 0.05 순간 멈춤, g.flash = 0.3 붉은 번쩍임, g.beep(높이, 길이, 'triangle', 끝높이, 0.06).
- 그리기(c는 캔버스): g.backdrop(c, P, 지평선y, 옆으로 민 정도) 하늘과 먼 배경, g.gray(c) 배경을 그린 다음 꼭 한 번 호출, g.glow(c, x, y, 반지름, '#색', 세기) 빛.
- 그림: g.spr(c, 이름, x, 발끝y, 높이, { flip, rot, squash, hit, alpha, shadow: 0 }). 이름은 'studentSide' 주인공, 'prof' 적({ b: 'enemy2' }로 다른 적, { a: 1 }로 보스), 'paper' 위협, 'pencil' 총알, 'coffee' 아이템, 'gem', 'tree' propA, 'lamp' propB, 그리고 'tile1', 'extra1' 같은 그림 이름 그대로.
- hud에서: g.text('글자', x, y, 크기, '#색', 'center') 외곽선 있는 제목 글씨, g.note('긴 글', x, y, 너비, 크기, '#색', 최대줄수, 'left') 자동 줄바꿈, g.bar(x, y, 너비, 0~1, '#색', '이름'). 이 셋은 hud 안에서만 써.
- 색: P.sky, P.grass, P.path(각각 두 색 배열), P.wall(세 색), P.edge, P.fog, P.trunk, P.leaf, P.roof, P.win, P.hill. 바닥과 벽은 이 색을 써야 그림체와 world가 어울려.
- 도구: HanGame.kit의 clamp(v, 최소, 최대), lerp(a, b, k), hash(n, m) 고정 난수, TAU.

## 수정 요청을 받으면

규칙이 바뀌면 ```js에 전체 코드를 다시 써. 그림이나 글만 바뀌면 js는 쓰지 마.
