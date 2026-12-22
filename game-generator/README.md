# 한줄게임

주제와 옵션을 고르면 Kiro가 그림, 대사, 특별 규칙을 만들어 게임으로 완성하는 서비스예요. 이 컴퓨터에서만 열려요.

## 실행

Node.js 18 이상과 Kiro CLI가 필요해요. `npm install`은 하지 않아도 돼요.

```
cd game-generator
npm run check       # Kiro와 힉스필드 연결 확인
npm start           # http://localhost:3000
npm run practice    # AI 없이 예시 게임으로 화면만 확인
```

처음이라면 먼저 `kiro-cli login`으로 로그인하세요.

## 힉스필드 연결

```
kiro-cli mcp add --name higgsfield --url https://mcp.higgsfield.ai/mcp
```

`kiro-cli`를 켜서 힉스필드에 로그인한 뒤 `npm run check`로 확인하세요.

## 공유 플랫폼에 공개하기

`.env.example`을 `.env`로 복사하고 `PLATFORM_URL`과 `UPLOAD_KEY`를 적으세요. `.env`는 깃허브에 올라가지 않아요.

플랫폼의 `POST /api/projects`는 `x-upload-key` 헤더와 multipart 폼(`title`, `description`, `author`, `type`, 파일 `game`, `intro`, `trailer`)을 받고 `{ "url": "소개 페이지 주소" }`로 답해야 해요.

## 파일

| 파일 | 하는 일 |
|---|---|
| server.js | 화면과 AI를 연결 |
| agent.js | ACP로 Kiro와 대화 |
| build.js | AI의 답을 검사하고 HTML로 조립 |
| AGENT.md | 게임 제작 규칙 |
| TRAILER.md | 애니메이션 예고편 프롬프트 규칙 |
| templates/ | 게임 엔진, 게임 화면, 소개 페이지 |
| output/ | 만든 게임. 깃허브에 올라가지 않음 |
