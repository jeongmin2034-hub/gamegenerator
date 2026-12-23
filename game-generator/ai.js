import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import './env.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const CLAUDE = path.join(ROOT, 'node_modules', '@agentclientprotocol', 'claude-agent-acp', 'dist', 'index.js');

export function chooseAI() {
  const cwd = path.join(ROOT, 'output', '.work');
  if ((process.env.AI || 'kiro').toLowerCase() !== 'claude') {
    return { name: 'Kiro', login: 'kiro-cli login', cmd: process.env.KIRO_CMD || 'kiro-cli', args: (process.env.KIRO_ARGS || 'acp').split(/\s+/), cwd };
  }
  if (!fs.existsSync(CLAUDE)) throw new Error('Claude 연결 프로그램이 없어요. game-generator 폴더에서 npm install을 먼저 실행해주세요.');
  const options = { tools: [], model: process.env.CLAUDE_MODEL || 'sonnet' };
  return {
    name: 'Claude', login: 'claude auth login', cmd: process.execPath, args: [CLAUDE], cwd,
    meta: (video) => ({ claudeCode: { options: video ? options : { ...options, settingSources: [] } } })
  };
}
