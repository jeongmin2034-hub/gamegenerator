# 한줄게임

주제와 옵션을 고르면 Kiro가 그림, 대사, 특별 규칙을 만들어 게임으로 완성하는 서비스예요. 이 컴퓨터에서만 열려요.

## 실행

Node.js 22 이상과 Kiro CLI 또는 Claude Code가 필요해요. Kiro를 쓰면 `npm install`은 하지 않아도 돼요.

```
cd game-generator
npm run check       # Kiro와 힉스필드 연결 확인
npm start           # http://localhost:3000
npm run practice    # AI 없이 예시 게임으로 화면만 확인
```

처음이라면 먼저 `kiro-cli login`으로 로그인하세요.

## AI 고르기

`.env.example`을 `.env`로 복사하고 `AI`를 적으세요.

| 값 | 쓰는 AI | 준비 |
|---|---|---|
| `AI=kiro` | Kiro (기본값) | `kiro-cli login` |
| `AI=claude` | Claude | `npm install` 후 `claude auth login` |

각자 자기 컴퓨터에서 자기 계정으로만 쓰세요. `CLAUDE_MODEL`은 `sonnet`, `opus`, `haiku` 중에서 고를 수 있어요.

## 힉스필드 연결

```
kiro-cli mcp add --name higgsfield --url https://mcp.higgsfield.ai/mcp
```

`kiro-cli`를 켜서 힉스필드에 로그인한 뒤 `npm run check`로 확인하세요.

## 공유 플랫폼에 공개하기

1. 수정 화면에서 "트레일러·소개 페이지 만들기"를 눌러요.
2. "전체 다운로드"로 ZIP을 받아요.
3. 공유 플랫폼의 "내 프로젝트 올리기"에 ZIP을 그대로 올려요.

ZIP 안에는 `info.json`(title, description, author, type), `game.html`, `intro.html`, `trailer.mp4`(있을 때만)가 있어요. 세 파일은 같은 폴더에 원래 이름으로 있어야 서로 연결돼요.

권한 문제가 풀리면 `.env`에 `PLATFORM_URL`과 `UPLOAD_KEY`를 적어 "학과에 공개" 버튼으로 바로 올릴 수도 있어요. 이때는 `POST /api/projects`에 `x-upload-key` 헤더와 multipart 폼(`title`, `description`, `author`, `type`, 파일 `game`, `intro`, `trailer`, `zip`)을 보내고 `{ "url": "소개 페이지 주소" }`를 받아요.

## 파일

| 파일 | 하는 일 |
|---|---|
| server.js | 화면과 AI를 연결 |
| ai.js | Kiro와 Claude 중 선택 |
| agent.js | ACP로 AI와 대화 |
| build.js | AI의 답을 검사하고 HTML로 조립 |
| zip.js | 전체 다운로드용 ZIP 만들기 |
| AGENT.md | 게임 제작 규칙 |
| TRAILER.md | 애니메이션 예고편 프롬프트 규칙 |
| templates/ | 게임 엔진, 게임 화면, 소개 페이지 |
| output/ | 만든 게임. 깃허브에 올라가지 않음 |
