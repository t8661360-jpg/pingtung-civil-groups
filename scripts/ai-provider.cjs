// 外部 AI 的共用呼叫層：Claude 優先，Gemini 只當備援。
// 使用者 2026-12-15 指示：「減少 Gemini API 的呼叫，以 Claude API 為優先」。
//
// 規則（初審、把關實測、改寫實測三支程式共用這一份，改順序只要改這裡）：
// 1. 預設順序 Claude → Gemini。Claude 有回覆，就不會呼叫 Gemini。
// 2. Gemini 只在「Claude 已設定好、但這一題取不到回覆」（過載、逾時、額度或花費上限已到）時才呼叫，
//    而且每題最多 3 次、每次執行最多 12 次；模型回報今日額度用完，就不再呼叫它。
// 3. Claude 還沒設定好（沒有金鑰、金鑰無效、模型名稱打錯）時，預設「不會」改用 Gemini，
//    直接停下來並說明要設定什麼——避免在沒人注意的情況下，又變回全部都問 Gemini。
//    真的要在這種情況也用 Gemini，要明確指定 AI_FALLBACK=always。
// 4. 金鑰只從環境變數讀（GitHub Actions secrets，由使用者自己設定），任何訊息都不會印出金鑰。
//
// 環境變數：
//   ANTHROPIC_API_KEY、CLAUDE_MODEL（預設 claude-haiku-5-5）
//   CLAUDE_RELAY_URL＋DRAFT_KEY：沒有 ANTHROPIC_API_KEY 時，改由 Cloudflare Worker 的 /claude 中繼呼叫（金鑰放在 Worker）
//   GEMINI_API_KEY、GEMINI_MODEL（選用，指定備援要先試的模型）
//   AI_FALLBACK＝auto（預設，見上）｜always｜no（只用 Claude）
//   PROVIDER＝明確指定順序時才用，例如 gemini、claude、claude,gemini、openai（指定後不套用上面的預設）
//   GEMINI_MAX_PER_ITEM（預設 3）、GEMINI_MAX_CALLS（備援時預設 12；單獨指定 Gemini 時預設不限）
'use strict';

const DEFAULTS = {
  claudeModel: 'claude-haiku-5-5',
  geminiModels: ['models/gemini-flash-latest', 'models/gemini-3.8-flash', 'models/gemini-flash-lite-latest'],
  openaiModel: 'gpt-4o',
  geminiPerItem: 3,
  geminiPerRun: 12,
  claudeMaxTokens: 8192,
};
const NAME = { claude: 'Claude', gemini: 'Gemini', openai: 'OpenAI' };
const ALIAS = { claude: 'claude', anthropic: 'claude', gemini: 'gemini', google: 'gemini', openai: 'openai', gpt: 'openai' };

// 回傳 { order, explicit, fallback }
function resolveOrder(env) {
  const explicit = String(env.PROVIDER || '').toLowerCase().split(/[\s,>|]+/).map(s => ALIAS[s]).filter(Boolean).filter((p, i, a) => a.indexOf(p) === i);
  if (explicit.length) return { order: explicit, explicit: true, fallback: 'explicit' };
  // 舊的 gpt-verify 流程只帶 OPENAI_API_KEY：維持原本行為
  if (env.OPENAI_API_KEY && !env.ANTHROPIC_API_KEY && !env.GEMINI_API_KEY) return { order: ['openai'], explicit: false, fallback: 'explicit' };
  const fb = String(env.AI_FALLBACK || 'auto').toLowerCase();
  const fallback = /^(no|off|false|0|none)$/.test(fb) ? 'no' : /^(always|yes|on|true|1)$/.test(fb) ? 'always' : 'auto';
  return { order: fallback === 'no' ? ['claude'] : ['claude', 'gemini'], explicit: false, fallback };
}

function parseJSON(text) {
  const t = String(text || '').trim().replace(/^```(?:json)?\s*/i, '').replace(/```\s*$/, '').trim();
  return JSON.parse(t);
}

function createAI(opts = {}) {
  const env = opts.env || process.env;
  const fetchFn = opts.fetch || globalThis.fetch;
  const sleep = opts.sleep || (ms => new Promise(r => setTimeout(r, ms)));
  const now = opts.now || (() => Date.now());
  const log = opts.log || (s => console.log(s));
  const timeoutMs = opts.timeoutMs || 120000;
  const geminiGapMs = opts.geminiGapMs == null ? 0 : opts.geminiGapMs;
  const { order, explicit, fallback } = resolveOrder(env);
  const geminiIsBackup = order.indexOf('gemini') > 0;
  const num = (v, d) => { const n = Number(v); return v !== undefined && v !== '' && Number.isFinite(n) && n >= 0 ? n : d; };
  const limits = {
    geminiPerItem: num(env.GEMINI_MAX_PER_ITEM, DEFAULTS.geminiPerItem),
    geminiPerRun: num(env.GEMINI_MAX_CALLS, geminiIsBackup ? DEFAULTS.geminiPerRun : Infinity),
  };
  const st = {
    claude: { off: '', setup: false, calls: 0, ok: 0, structured: true, usage: { input: 0, output: 0 } },
    gemini: { off: '', setup: false, calls: 0, ok: 0, dead: new Set(), sticky: '', lastAt: 0 },
    openai: { off: '', setup: false, calls: 0, ok: 0 },
  };
  // 金鑰不可以出現在任何訊息裡（API 的錯誤訊息理論上不會回傳金鑰，這裡再保險一次）
  const secrets = ['ANTHROPIC_API_KEY', 'GEMINI_API_KEY', 'OPENAI_API_KEY', 'DRAFT_KEY'].map(k => env[k]).filter(v => v && String(v).length >= 6).map(String);
  const clean = s => secrets.reduce((a, k) => a.split(k).join('***'), String(s == null ? '' : s));
  const signal = () => (typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(timeoutMs) : undefined);
  const header = (r, k) => { try { return r.headers && typeof r.headers.get === 'function' ? r.headers.get(k) : (r.headers || {})[k]; } catch (e) { return null; } };
  const turnOff = (p, why, setup) => { st[p].off = why; st[p].setup = !!setup; return new Error(why); };

  async function callClaude(req) {
    const s = st.claude, key = env.ANTHROPIC_API_KEY;
    // 沒有直接的金鑰時，改走 Cloudflare Worker 的 /claude 中繼（金鑰放在 Worker，GitHub 只帶 DRAFT_KEY）
    const relay = !key && env.CLAUDE_RELAY_URL && env.DRAFT_KEY ? String(env.CLAUDE_RELAY_URL).replace(/\/+$/, '') + '/claude' : '';
    if (!key && !relay) throw turnOff('claude', '尚未設定 Claude（ANTHROPIC_API_KEY，或 CLAUDE_RELAY_URL＋DRAFT_KEY）', true);
    const endpoint = relay || 'https://api.anthropic.com/v1/messages';
    const headers = relay ? { 'x-draft-key': env.DRAFT_KEY, 'content-type': 'application/json' } : { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' };
    const model = env.CLAUDE_MODEL || DEFAULTS.claudeModel;
    let maxTokens = req.maxTokens || DEFAULTS.claudeMaxTokens, last = '', bare429 = 0;
    for (let t = 0; t < 3; t++) {
      // 不送 temperature：新模型會先思考再作答，思考也算在 max_tokens 內，所以上限要給夠
      const body = { model, max_tokens: maxTokens, messages: [{ role: 'user', content: req.user }] };
      if (req.system) body.system = req.system;
      const structured = !!(req.json && req.schema && s.structured);
      if (structured) body.output_config = { format: { type: 'json_schema', schema: req.schema } };
      let r, j;
      s.calls++;
      try {
        r = await fetchFn(endpoint, { method: 'POST', signal: signal(), headers, body: JSON.stringify(body) });
        j = await r.json().catch(() => ({}));
      } catch (e) { last = 'Claude 連線失敗或逾時'; await sleep(5000); continue; }
      const msg = clean((j && j.error && j.error.message) || '');
      if (r.ok) {
        if (j.usage) { s.usage.input += j.usage.input_tokens || 0; s.usage.output += j.usage.output_tokens || 0; }
        if (j.stop_reason === 'refusal') throw new Error('Claude 沒有回答這一題（refusal）');
        const text = (j.content || []).filter(b => b && b.type === 'text').map(b => b.text || '').join('').trim();
        if (j.stop_reason === 'max_tokens') { maxTokens = Math.min(maxTokens * 2, 32000); last = 'Claude 的回覆被長度上限截斷'; continue; }
        if (!text) { last = 'Claude 回覆是空白'; continue; }
        if (req.json) { try { parseJSON(text); } catch (e) { last = 'Claude 的回覆不是 JSON'; continue; } }
        return { text, model: j.model || model };
      }
      if (r.status === 400 && structured && /output_config|output_format|json_schema|schema/i.test(msg)) {
        s.structured = false; last = 'Claude 不接受指定的輸出格式，改用一般輸出重試'; t--; continue; // 只會發生一次：之後不再帶 output_config
      }
      if (relay && (r.status === 403 || r.status === 404 || r.status === 405 || /relay_not_configured/.test(JSON.stringify(j || {})))) throw turnOff('claude', `Claude 中繼無法使用（${r.status}）：Worker 尚未更新、DRAFT_KEY 不符或 Worker 沒有 ANTHROPIC_API_KEY`, true);
      if (r.status === 401 || r.status === 403) throw turnOff('claude', `Claude 金鑰無效或沒有權限（${r.status}）`, true);
      if (r.status === 404) throw turnOff('claude', `找不到 Claude 模型「${model}」（404）`, true);
      if (r.status === 402 || (r.status === 400 && /credit balance|spend limit|usage limit|billing/i.test(msg))) throw turnOff('claude', `Claude 的額度或花費上限已到（${r.status}）`, false);
      if (r.status === 429) {
        const ra = Number(header(r, 'retry-after'));
        if (ra > 0) { last = 'Claude 429（呼叫太頻繁）'; await sleep(Math.min(ra, 60) * 1000); continue; }
        // 沒有 retry-after：多半是每月用量或花費上限，等也不會過；再確認一次就停
        if (++bare429 >= 2) throw turnOff('claude', 'Claude 已達用量或花費上限（429）', false);
        last = 'Claude 429'; await sleep(15000); continue;
      }
      if (r.status >= 500) { last = `Claude ${r.status}（暫時過載或逾時）`; await sleep(8000 * (t + 1)); continue; }
      throw new Error(`Claude ${r.status}${msg ? ' ' + msg.slice(0, 160) : ''}`);
    }
    throw new Error(last || 'Claude 沒有回覆');
  }

  function geminiRetryDelay(j) {
    try {
      for (const d of (j.error.details || [])) { const m = /^(\d+(?:\.\d+)?)s$/.exec(String(d.retryDelay || '')); if (m) return Number(m[1]); }
    } catch (e) {}
    return 0;
  }
  async function callGemini(req) {
    const s = st.gemini, key = env.GEMINI_API_KEY;
    if (!key) throw turnOff('gemini', '尚未設定 GEMINI_API_KEY', true);
    const API = 'https://generativelanguage.googleapis.com/v1beta';
    const cands = [s.sticky, env.GEMINI_MODEL, ...DEFAULTS.geminiModels].filter((m, i, a) => m && a.indexOf(m) === i);
    let used = 0, last = '';
    for (const m of cands) {
      if (s.dead.has(m)) continue;
      for (let t = 0; t < 2; t++) {
        if (used >= limits.geminiPerItem) throw new Error(`${last || 'Gemini 沒有回覆'}（這一題的 Gemini 呼叫上限 ${limits.geminiPerItem} 次已到）`);
        if (s.calls >= limits.geminiPerRun) throw turnOff('gemini', `本次執行的 Gemini 呼叫上限（${limits.geminiPerRun} 次）已到，不再呼叫`, false);
        const wait = s.lastAt + geminiGapMs - now();
        if (s.lastAt && wait > 0) await sleep(wait);
        used++; s.calls++; s.lastAt = now();
        const generationConfig = { temperature: req.temperature == null ? 0 : req.temperature, maxOutputTokens: req.geminiMaxTokens || 4096 };
        if (req.json) generationConfig.responseMimeType = 'application/json';
        const body = { contents: [{ role: 'user', parts: [{ text: req.user }] }], generationConfig };
        if (req.system) body.systemInstruction = { parts: [{ text: req.system }] };
        let r, j;
        try {
          r = await fetchFn(`${API}/${m}:generateContent`, { method: 'POST', signal: signal(), headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body) });
          j = await r.json().catch(() => ({}));
        } catch (e) { last = `${m} 連線失敗或逾時`; continue; }
        const msg = clean((j && j.error && j.error.message) || '');
        if (r.ok) {
          const parts = (j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts) || [];
          const text = parts.filter(p => !p.thought).map(p => p.text || '').join('').trim();
          if (!text) { last = `${m} 回覆是空白`; continue; }
          if (req.json) { try { parseJSON(text); } catch (e) { last = `${m} 的回覆不是 JSON`; continue; } }
          s.sticky = m; // 之後先用這個確定能用的模型，不再從頭試
          return { text, model: m };
        }
        if (r.status === 429) {
          const detail = msg + ' ' + clean(JSON.stringify((j && j.error && j.error.details) || ''));
          if (/PerDay|per day|daily/i.test(detail)) { s.dead.add(m); last = `${m} 今日額度已用完`; break; } // 今天再問也沒用
          if (t === 0) { last = `${m} 429（呼叫太頻繁）`; await sleep(Math.min(geminiRetryDelay(j) || 20, 40) * 1000); continue; }
          s.dead.add(m); last = `${m} 429（等過仍然不行，本次不再用這個模型）`; break;
        }
        if (r.status === 401 || r.status === 403 || (r.status === 400 && /api key/i.test(msg))) throw turnOff('gemini', `Gemini 金鑰無效或沒有權限（${r.status}）`, true);
        if (r.status === 404 || r.status === 400) { s.dead.add(m); last = `${m} 不能用（${r.status}）`; break; }
        last = `${m} ${r.status}${r.status >= 500 ? '（暫時過載）' : ''}`; // 過載時換下一個模型，不在同一個模型上一直重試
        break;
      }
    }
    if (cands.every(m => s.dead.has(m))) turnOff('gemini', 'Gemini 可用的模型額度都用完了（或都不能用），本次不再呼叫', false);
    throw new Error(last || st.gemini.off || 'Gemini 沒有回覆');
  }

  async function callOpenAI(req) {
    const s = st.openai, key = env.OPENAI_API_KEY;
    if (!key) throw turnOff('openai', '尚未設定 OPENAI_API_KEY', true);
    const model = env.OPENAI_MODEL || DEFAULTS.openaiModel;
    const messages = [];
    if (req.system) messages.push({ role: 'system', content: req.system });
    messages.push({ role: 'user', content: req.user });
    const body = { model, temperature: req.temperature == null ? 0 : req.temperature, messages };
    if (req.json) body.response_format = { type: 'json_object' };
    s.calls++;
    const r = await fetchFn('https://api.openai.com/v1/chat/completions', { method: 'POST', signal: signal(), headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key }, body: JSON.stringify(body) });
    if (!r.ok) {
      const t = clean(await r.text().catch(() => '')).slice(0, 200);
      if (r.status === 401 || r.status === 403) throw turnOff('openai', `OpenAI 金鑰無效或沒有權限（${r.status}）`, true);
      throw new Error(`OpenAI ${r.status} ${t}`);
    }
    const j = await r.json();
    const text = String((j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content) || '').trim();
    if (!text) throw new Error('OpenAI 回覆是空白');
    if (req.json) parseJSON(text);
    return { text, model };
  }
  const CALL = { claude: callClaude, gemini: callGemini, openai: callOpenAI };

  // req：{ system, user, json, schema, maxTokens, temperature }
  // 回傳：{ provider, model, text, data（json 時）, tried:[{provider,error}] }；全部失敗丟出 Error（e.fatal 表示要先處理設定，別再往下問）
  async function ask(req) {
    const tried = [];
    for (let i = 0; i < order.length; i++) {
      const p = order[i], s = st[p];
      if (!s.off) {
        try {
          const r = await CALL[p](req);
          s.ok++;
          return { provider: p, model: r.model, text: r.text, data: req.json ? parseJSON(r.text) : undefined, tried };
        } catch (e) { tried.push({ provider: p, error: clean(e.message) }); }
      } else tried.push({ provider: p, error: s.off });
      // Claude 還沒設定好：預設不改用 Gemini（見檔頭第 3 點）
      if (p === 'claude' && s.off && s.setup && fallback === 'auto' && order[i + 1]) {
        const err = new Error(`${s.off}。依「Claude 優先」的設定，這次不會改用 ${NAME[order[i + 1]]}；請先把 Claude 設定好再重跑（金鑰請使用者自行設定）。`);
        err.fatal = true; err.tried = tried; throw err;
      }
    }
    const err = new Error('沒有取得 AI 回覆（' + tried.map(t => NAME[t.provider] + '：' + t.error).join('；') + '）');
    err.tried = tried; err.fatal = order.every(p => st[p].off); throw err;
  }

  function stats() {
    const o = {};
    for (const p of order) o[p] = { calls: st[p].calls, answered: st[p].ok, off: st[p].off || '' };
    if (o.claude) o.claude.usage = { ...st.claude.usage };
    return o;
  }
  function summary() {
    const parts = order.map(p => `${NAME[p]} 回覆 ${st[p].ok} 題（呼叫 ${st[p].calls} 次${st[p].off ? '；' + st[p].off : ''}）`);
    const u = st.claude.usage;
    if (order.includes('claude') && (u.input || u.output)) parts.push(`Claude 用量：輸入 ${u.input}、輸出 ${u.output} tokens`);
    return `順序：${order.map(p => NAME[p]).join(' → ')}｜` + parts.join('｜');
  }
  return { order, explicit, fallback, limits, ask, stats, summary, clean, log };
}

module.exports = { createAI, resolveOrder, parseJSON, DEFAULTS, NAME };
