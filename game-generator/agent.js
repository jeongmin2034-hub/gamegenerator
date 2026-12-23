import { spawn } from 'node:child_process';
import readline from 'node:readline';
import fs from 'node:fs';
import path from 'node:path';

const VIDEO_TOOLS = /generate_video|generate_image|media_upload|media_confirm|estimate_video_cost|jobs_wait|job_display|show_generation|models_explore|balance|get_memory|get_preset_instructions/;

export class Agent {
  constructor({ cmd, args, cwd, name = 'Kiro', login = 'kiro-cli login', meta }) {
    Object.assign(this, { cmd, args, cwd, name, login, meta, next: 1, waiting: new Map(), listeners: new Map(), taps: new Map(), videoSessions: new Set() });
  }

  start() {
    if (!this.ready) this.ready = this.connect().catch((e) => { this.stop(); throw e; });
    return this.ready;
  }

  async connect() {
    fs.mkdirSync(path.join(this.cwd, '.kiro', 'settings'), { recursive: true });
    fs.writeFileSync(path.join(this.cwd, '.kiro', 'settings', 'mcp.json'), JSON.stringify({ mcpServers: { higgsfield: { url: 'https://mcp.higgsfield.ai/mcp' } } }, null, 2));
    this.child = spawn(this.cmd, this.args, { cwd: this.cwd, stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, GEMINI_API_KEY: undefined } });
    this.log = '';
    this.child.stderr.on('data', (d) => { this.log = (this.log + d).slice(-2000); });
    this.child.stdin.on('error', () => {});
    this.child.on('error', (e) => this.fail(e.code === 'ENOENT' ? `${this.cmd}를 찾을 수 없어요. 설치됐는지 확인하거나 .env의 KIRO_CMD에 전체 경로를 적어주세요.` : e.message));
    this.child.on('exit', (code) => this.fail(`${this.name}가 종료됐어요(코드 ${code}). ${this.log.trim().slice(-300)}`));
    readline.createInterface({ input: this.child.stdout }).on('line', (l) => this.receive(l));
    await this.call('initialize', {
      protocolVersion: 1,
      clientCapabilities: { fs: { readTextFile: false, writeTextFile: false }, terminal: false },
      clientInfo: { name: 'game-generator', version: '1.0.0' }
    }, 60000);
  }

  fail(message) {
    for (const w of this.waiting.values()) { clearTimeout(w.timer); w.reject(new Error(message)); }
    this.waiting.clear();
    this.ready = null;
    this.child = null;
  }

  stop() {
    const child = this.child;
    this.fail('연결을 닫았어요.');
    if (child) child.kill();
  }

  send(msg) {
    if (this.child) this.child.stdin.write(JSON.stringify({ jsonrpc: '2.0', ...msg }) + '\n');
  }

  call(method, params, limit = 600000) {
    const id = this.next++;
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        this.waiting.delete(id);
        if (params.sessionId) this.send({ method: 'session/cancel', params: { sessionId: params.sessionId } });
        reject(new Error(this.name + '의 응답이 너무 오래 걸려서 멈췄어요.'));
      }, limit);
      this.waiting.set(id, { resolve, reject, timer });
      this.send({ id, method, params });
    });
  }

  receive(line) {
    let msg;
    try { msg = JSON.parse(line); } catch { return; }
    if (msg.method && msg.id !== undefined) return this.answer(msg);
    if (msg.method) return this.notify(msg.params || {});
    const w = this.waiting.get(msg.id);
    if (!w) return;
    this.waiting.delete(msg.id);
    clearTimeout(w.timer);
    if (msg.error) w.reject(new Error(explain(msg.error, this)));
    else w.resolve(msg.result);
  }

  answer(msg) {
    if (msg.method !== 'session/request_permission') {
      return this.send({ id: msg.id, error: { code: -32601, message: 'Method not found' } });
    }
    const { options = [], toolCall = {}, sessionId } = msg.params || {};
    const name = [toolCall.title, toolCall.name, toolCall.toolName].filter(Boolean).join(' ');
    const safeKind = !['execute', 'edit', 'delete', 'move'].includes(toolCall.kind);
    const ok = this.videoSessions.has(sessionId) && safeKind && VIDEO_TOOLS.test(name);
    const pick = options.find((o) => o.kind === (ok ? 'allow_once' : 'reject_once'));
    this.send({ id: msg.id, result: { outcome: pick ? { outcome: 'selected', optionId: pick.optionId } : { outcome: 'cancelled' } } });
  }

  notify(params) {
    const u = params.update || params;
    const kind = String(u.sessionUpdate || u.type || '').toLowerCase().replace(/_/g, '');
    if (kind === 'toolcallupdate' && this.taps.has(params.sessionId)) this.taps.get(params.sessionId).push(...strings([u.content, u.rawOutput]));
    if (kind !== 'agentmessagechunk') return;
    const text = u.content?.text ?? u.text ?? (typeof u.content === 'string' ? u.content : '');
    const listen = this.listeners.get(params.sessionId);
    if (listen && text) listen(text);
  }

  async session({ video = false } = {}) {
    await this.start();
    const { sessionId } = await this.call('session/new', { cwd: this.cwd, mcpServers: [], ...(this.meta ? { _meta: this.meta(video) } : {}) }, 90000);
    if (video) this.videoSessions.add(sessionId);
    return sessionId;
  }

  async ask(sessionId, text, onText = () => {}, limit) {
    let full = '';
    this.listeners.set(sessionId, (t) => { full += t; onText(full); });
    const content = [{ type: 'text', text }];
    try {
      await this.call('session/prompt', { sessionId, prompt: content, content }, limit);
      return full;
    } finally {
      this.listeners.delete(sessionId);
    }
  }
}

function strings(v) { return typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(strings) : []; }

function explain(error, { name, login }) {
  const text = `${error.message || ''} ${typeof error.data === 'string' ? error.data : JSON.stringify(error.data || '')}`;
  if (/auth|log ?in|sign/i.test(text)) return `${name}에 로그인되어 있지 않아요. 터미널에서 ${login}을 실행해주세요.`;
  if (/limit|quota|credit|throttl/i.test(text)) return '생성 한도가 끝났어요. 이미 만든 게임은 계속 플레이할 수 있어요.';
  return `${name} 오류: ${text.trim().slice(0, 300)}`;
}
