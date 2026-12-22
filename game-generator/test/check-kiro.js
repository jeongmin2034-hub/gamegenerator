import '../env.js';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Agent } from '../agent.js';

const cwd = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'output', '.work');
const agent = new Agent({ cmd: process.env.KIRO_CMD || 'kiro-cli', args: (process.env.KIRO_ARGS || 'acp').split(/\s+/), cwd });
try {
  console.log('1. Kiro에 연결하는 중...');
  const session = await agent.session({ video: true });
  console.log('   연결 성공');
  console.log('2. AI에게 말 거는 중...');
  const hi = await agent.ask(session, '도구를 쓰지 말고 "준비 완료"라고만 답해줘.', undefined, 120000);
  console.log('   답변:', hi.trim() || '(답변 글자를 받지 못했어요)');
  console.log('3. 힉스필드를 확인하는 중... (조회만 해서 크레딧은 안 써요)');
  const video = await agent.ask(session, 'higgsfield MCP의 balance 도구로 남은 크레딧만 조회해서 한 줄로 알려줘. 다른 도구는 쓰지 마. 도구가 없으면 "연결 안 됨"이라고만 답해.', undefined, 180000);
  console.log('   답변:', video.trim());
} catch (e) {
  console.log('실패:', e.message);
  process.exitCode = 1;
}
agent.stop();
