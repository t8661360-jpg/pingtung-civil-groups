// 2026-12-24：備援核對（worker/semantic.js 的 /check）每天的次數原本算錯，總數停在 10，CHECK_CAP 沒有作用。這裡確認次數會一直累加、上限會擋、兩台機器合計正確、KV 寫不進去照常核對。不連網。
const assert = require('node:assert/strict');
(async () => {
  const ORIGIN = 'https://t8661360-jpg.github.io', BANK = ['理事長的任期多久', '理事長可以連任幾次', '會員大會多久開一次', '會費可以調整嗎'];
  global.fetch = async url => { if (String(url).includes('keyword-questions.json')) return new Response(JSON.stringify({ updatedAt: 't', questions: BANK })); throw new Error('unexpected ' + url); };
  const vec = t => { const v = new Array(1024).fill(0); for (const c of t) v[c.codePointAt(0) % 1024] += 1; return v; };
  const AI = { run: async (m, o) => /bge-m3/.test(m) ? { data: o.text.map(vec) } : /reranker/.test(m) ? { response: o.contexts.map((c, i) => ({ id: i, score: 0.9 })) } : { response: '{"ok":true,"pick":0}' } };
  const store = (failChk) => { const m = new Map(); const kv = { m, chk: 0,
    get: async (k, type) => { const v = m.get(k); return v === undefined ? null : type === 'json' ? JSON.parse(v) : v; },
    put: async (k, v) => { if (k.startsWith('chk:')) { if (failChk) throw new Error('KV put() limit exceeded for the day.'); kv.chk++; } m.set(k, v); }, delete: async k => { m.delete(k); } }; return kv; };
  let seq = 0; const machine = async () => (await import('./worker/semantic.js?machine=' + ++seq)).default; // 每次都是一台新的機器（記憶體從零開始）
  let ip = 0;
  const run = async (W, SEM, n, cap) => { const out = {}; for (let i = 0; i < n; i++) { ip++;
    const r = await W.fetch(new Request('https://s.dev/check', { method: 'POST', headers: { Origin: ORIGIN, 'CF-Connecting-IP': '10.' + (ip >> 8) + '.' + (ip & 255) + '.1' }, body: JSON.stringify({ q: '理事長的任期多久', t: '理事長一任幾年', s: '四年' }) }), { AI, SEM, ...(cap === undefined ? {} : { CHECK_CAP: String(cap) }) });
    const j = await r.json(), k = j.ok ? 'ok' : j.why; out[k] = (out[k] || 0) + 1; } return out; };
  const total = SEM => { const k = [...SEM.m.keys()].find(x => x.startsWith('chk:')); return k ? Number(SEM.m.get(k)) : 0; };
  const ready = async SEM => { const W = await machine(); const r = await W.fetch(new Request('https://s.dev/build?kind=q', { headers: { Origin: ORIGIN } }), { AI, SEM }); assert.ok((await r.json()).ok); return W; };

  // 1. 一台機器：40 次就記 40，只寫 4 次
  let S = store(), A = await ready(S);
  assert.deepEqual(await run(A, S, 40), { ok: 40 }); assert.equal(total(S), 40); assert.equal(S.chk, 4);
  // 2. 每天上限：第 36 次起不再核對；設成 0 就是暫停
  S = store(); A = await ready(S); assert.deepEqual(await run(A, S, 40, 35), { ok: 35, cap: 5 });
  S = store(); A = await ready(S); assert.deepEqual(await run(A, S, 3, 0), { cap: 3 });
  // 3. 兩台機器輪流做：合計正確，後開的那一台接著前面的數字算
  S = store(); A = await ready(S); await run(A, S, 20, 50); const B = await machine(); assert.deepEqual(await run(B, S, 40, 50), { ok: 30, cap: 10 }); assert.equal(total(S), 50);
  await run(A, S, 10, 200); assert.equal(total(S), 60, '前一台再做 10 次，要加在兩台合計上');
  // 4. KV 當天寫不進去：核對照常，機器自己記得的次數還是會擋
  S = store(true); A = await ready(S); assert.deepEqual(await run(A, S, 40, 35), { ok: 35, cap: 5 });
  console.log('check quota: counts add up, cap works, KV failures never stop the check');
})().catch(e => { console.error(e); process.exit(1); });
