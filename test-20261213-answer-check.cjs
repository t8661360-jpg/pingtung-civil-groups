// 答案顯示前的把關（2026-12-13）：仲裁層主題檢查、Worker /check、網頁 answer-check.js
const assert = require('assert');
const fs = require('fs');
const vm = require('vm');
const path = require('path');

(async () => {
  // ===== A. 仲裁層：直接回答一個強主題詞都沒碰到時，不直接採用 =====
  const A = require('./answer-arbiter.js');
  assert.strictEqual(A.judge('常務監事未經理事會同意，擅自加入其他商業同業公會', [{ direct: true, title: '理事會要理事過半數出席才能開', summary: '人民團體法第29條' }]).answer.title, '理事會要理事過半數出席才能開', '預設關閉：照舊');
  globalThis.__arbiterTopicGate = true;
  const wrong = { direct: true, title: '理事會要理事過半數出席才能開，出席理事過半數同意才能決議', summary: '人民團體法第29條：理事會、監事會須有理事、監事過半數之出席，出席人數較多數之同意。', category: '社會團體' };
  const right = { direct: true, title: '公會的理監事另外加入其他商業同業公會：法規沒有規定要先經理事會同意', summary: '常務監事以公司行號加入其他商業同業公會，入會依商業團體法第12條。', category: '職業團體' };
  const q1 = '常務監事未經理事會同意，擅自加入其他商業同業公會';
  assert.ok(!A.judge(q1, [wrong]).answer, '答非所問的直接回答不再直接採用');
  assert.strictEqual(A.judge(q1, [wrong, right]).answer, right, '有對題的候選時改用對題的');
  // 問題只有一個強主題詞（或只有泛詞）時照舊直接採用，不誤擋
  const quorum = { direct: true, title: '理事會要理事過半數出席才能開', summary: '人民團體法第29條：理事會須有理事過半數之出席。' };
  assert.strictEqual(A.judge('理事會要幾個人出席才能開', [quorum]).answer, quorum);
  const loan = { direct: true, title: '協會可以向銀行貸款嗎：法規沒有明文禁止', summary: '協會向銀行借款，法規沒有明文禁止。' };
  assert.strictEqual(A.judge('協會可以向銀行借錢嗎', [loan]).answer, loan);

  // ===== B. Worker /check：只回判定和題庫原題 =====
  const W = (await import(path.join(__dirname, 'worker', 'semantic.js'))).default;
  const DIM = 1024, bank = ['常務監事可以加入其他公會嗎', '理事會要幾個人出席才能開', '會員可以同時加入別的公會嗎'];
  const vecOf = i => { const v = new Array(DIM).fill(0); v[i] = 1; return v; };
  const kv = new Map();
  kv.set('q:meta', JSON.stringify({ ver: 'v1', parts: 1, n: bank.length }));
  kv.set('q:q:v1', JSON.stringify(bank));
  const P = new Int8Array(bank.length * DIM); bank.forEach((_, i) => { P[i * DIM + i] = 127; });
  kv.set('q:p:v1:0', P.buffer); kv.set('q:s:v1:0', new Float32Array(bank.map(() => 1 / 127)).buffer);
  const SEM = { get: async (k, t) => { const v = kv.get(k); if (v === undefined) return null; return t === 'json' ? JSON.parse(v) : v; }, put: async (k, v) => { kv.set(k, v); }, delete: async k => { kv.delete(k); } };
  let reply = '{"ok":false,"pick":1}', lastMsgs = null, calls = 0;
  const AI = { run: async (model, inp) => {
    if (/bge-m3/.test(model)) return { data: inp.text.map(() => vecOf(0)) };
    if (/reranker/.test(model)) return { response: inp.contexts.map((c, id) => ({ id, score: id === 0 ? 0.99 : 0.4 })) };
    calls++; lastMsgs = inp.messages; return { response: reply };
  } };
  const env = { AI, SEM, CHECK_CAP: '3' };
  const post = (p, body, origin) => W.fetch(new Request('https://w.invalid' + p, { method: 'POST', body: JSON.stringify(body), headers: origin ? { Origin: origin, 'CF-Connecting-IP': '1.1.1.1' } : { 'CF-Connecting-IP': '1.1.1.1' } }), env);
  let r = await (await post('/check', { q: q1, t: wrong.title, s: wrong.summary })).json();
  assert.strictEqual(r.verdict, 'swap'); assert.strictEqual(r.pick, '常務監事可以加入其他公會嗎');
  assert.ok(lastMsgs[1].content.includes(q1) && lastMsgs[1].content.includes(wrong.title), '模型拿到民眾問題和答案標題');
  reply = '<think>想一下</think>{"ok":true}';
  r = await (await post('/check', { q: '理事會要幾個人出席才能開', t: quorum.title, s: quorum.summary })).json();
  assert.strictEqual(r.verdict, 'ok');
  reply = '{"ok":false,"pick":0}';
  r = await (await post('/check', { q: '協會可以養寵物當吉祥物嗎', t: wrong.title })).json();
  assert.strictEqual(r.verdict, 'none'); assert.strictEqual(r.pick, '');
  // 每天上限：超過就回 ok:false，網頁照原本答案顯示
  r = await (await post('/check', { q: '理事會要幾個人出席才能開', t: quorum.title })).json();
  assert.strictEqual(r.ok, false); assert.strictEqual(r.why, 'cap'); assert.strictEqual(calls, 3);
  env.CHECK_CAP = '0'; r = await (await post('/check', { q: '協會可以養寵物當吉祥物嗎', t: wrong.title })).json(); assert.strictEqual(r.why, 'cap', 'CHECK_CAP=0 等於暫停');
  // 模型回亂碼、編號超出範圍：不採用
  env.CHECK_CAP = '100'; reply = '我覺得是第 9 題';
  r = await (await post('/check', { q: '理事會要幾個人出席才能開', t: quorum.title })).json();
  assert.strictEqual(r.ok, false);
  reply = '{"ok":false,"pick":9}';
  r = await (await post('/check', { q: '理事會要幾個人出席才能開', t: quorum.title })).json();
  assert.strictEqual(r.verdict, 'none');
  // 其他網站不能呼叫
  assert.strictEqual((await post('/check', { q: q1, t: 'x' }, 'https://evil.example')).status, 403);

  // ===== C. 網頁 answer-check.js =====
  function page(metaOn, checkReply) {
    const board = { classList: new Set(), title: '', nodes: [], querySelector(sel) {
      if (sel === '.atitle') return { textContent: board.title };
      if (sel === '.qline') return { nextSibling: {} };
      if (sel === '.ac-note') return board.nodes.find(n => n.className === 'ac-note') || null;
      return null; },
      insertBefore(n) { n.remove = () => { board.nodes = board.nodes.filter(x => x !== n); }; board.nodes.push(n); }, appendChild(n) { this.insertBefore(n); } };
    board.classList.add = board.classList.add.bind(board.classList);
    board.classList.remove = board.classList.delete.bind(board.classList);
    board.classList.contains = board.classList.has.bind(board.classList);
    const listeners = [], rendered = [], rescues = [];
    let typed = '';
    const ctx = {
      window: {}, location: { search: '' }, URLSearchParams, setTimeout, clearTimeout, AbortController, JSON, Date, Promise, localStorage: { getItem: () => null, setItem: () => {} },
      document: {
        querySelector: sel => sel === '#board' ? board : sel.includes('answer-check') ? { content: metaOn ? 'on' : 'off' } : sel.includes('semantic-endpoint') ? { content: 'https://w.invalid' } : null,
        addEventListener: (t, f) => listeners.push([t, f]), getElementById: () => ({ value: typed }),
        createElement: () => ({ className: '', textContent: '' }), head: { appendChild() {} },
      },
      fetch: () => Promise.resolve({ ok: true, json: () => Promise.resolve(checkReply) }),
    };
    ctx.renderAnswer = (q, a) => { board.title = a.title; rendered.push(a); };
    ctx.window.LocalUnderstand = { rescue: (raw, canon) => rescues.push([raw, canon]), busy: () => false };
    ctx.window.SemanticUnderstand = { menuOf: (raw, j) => (j.top || []).map(t => t.q) };
    vm.createContext(ctx);
    vm.runInContext(fs.readFileSync(path.join(__dirname, 'answer-check.js'), 'utf8'), ctx);
    const submit = q => { typed = q; listeners.filter(l => l[0] === 'submit').forEach(l => l[1]({ target: { id: 'askform' } })); };
    return { ctx, board, rendered, rescues, submit };
  }
  const tick = () => new Promise(r => setTimeout(r, 20));
  // 預設關閉：完全不介入
  let p = page(false, { ok: true, verdict: 'swap', pick: '常務監事可以加入其他公會嗎' });
  p.submit(q1); p.ctx.renderAnswer(q1, wrong); await tick();
  assert.strictEqual(p.rescues.length, 0); assert.ok(!p.board.classList.has('ac-wait'));
  // 開啟：先藏住答案，判定換題就用題庫那一題重新回答
  p = page(true, { ok: true, verdict: 'swap', pick: '常務監事可以加入其他公會嗎' });
  p.submit(q1); p.ctx.renderAnswer(q1, wrong);
  assert.ok(p.board.classList.has('ac-wait'), '確認期間答案先不顯示');
  await tick();
  assert.ok(!p.board.classList.has('ac-wait'));
  assert.deepStrictEqual(p.rescues[0], [q1, '常務監事可以加入其他公會嗎']);
  // 判定對題：照原本答案
  p = page(true, { ok: true, verdict: 'ok' });
  p.submit('理事會要幾個人出席才能開'); p.ctx.renderAnswer('理事會要幾個人出席才能開', quorum); await tick();
  assert.strictEqual(p.rescues.length, 0); assert.strictEqual(p.rendered.length, 1); assert.ok(!p.board.classList.has('ac-wait'));
  // 判定不對題、題庫也沒有：列選單；選單列不出來就用固定用語
  p = page(true, { ok: true, verdict: 'none', top: [{ q: '甲題', s: 0.9 }, { q: '乙題', s: 0.88 }] });
  p.submit('協會可以養寵物當吉祥物嗎'); p.ctx.renderAnswer('協會可以養寵物當吉祥物嗎', wrong); await tick();
  assert.strictEqual(p.rendered[1].title, '您是不是要問以下相關的問題？');
  p = page(true, { ok: true, verdict: 'none', top: [] });
  p.submit('協會可以養寵物當吉祥物嗎'); p.ctx.renderAnswer('協會可以養寵物當吉祥物嗎', wrong); await tick();
  assert.ok(/難倒小屏/.test(p.rendered[1].summary) && /電洽承辦人員/.test(p.rendered[1].summary));
  // 雲端失敗（額度用完等）：照原本答案顯示
  p = page(true, { ok: false, why: 'cap' });
  p.submit(q1); p.ctx.renderAnswer(q1, wrong); await tick();
  assert.strictEqual(p.rendered.length, 1); assert.ok(!p.board.classList.has('ac-wait'));
  // 不是民眾自己打的（按鈕、選單）、選單和難倒小屏：不檢查
  p = page(true, { ok: true, verdict: 'none', top: [] });
  p.submit('別的問題'); p.ctx.renderAnswer(q1, wrong); await tick();
  assert.strictEqual(p.rendered.length, 1);
  p.submit('協會可以養寵物當吉祥物嗎'); p.ctx.renderAnswer('協會可以養寵物當吉祥物嗎', { title: '抱歉，這個問題難倒小屏了', summary: '' }); await tick();
  assert.strictEqual(p.rendered.length, 2);
  console.log('test-20261213-answer-check: ok');
})().catch(e => { console.error(e); process.exit(1); });
