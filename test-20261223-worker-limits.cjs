// 2026-12-23：Cloudflare KV 一天只能寫 1,000 次，寫滿以後 Claude 核對整個停擺。這裡重現「KV 寫不進去」，並檢查寫入次數、上限和短名單。不連網。
const assert = require('node:assert/strict'), fs = require('fs');
(async () => {
  const W = (await import('./worker/unanswered-relay.js')).default;
  const ORIGIN = 'https://t8661360-jpg.github.io', BANK = JSON.parse(fs.readFileSync(__dirname + '/data/keyword-questions.json', 'utf8')).questions;
  const calls = []; let reply = () => '{"ok":true}'; console.log = (o => (...a) => { if (!/^(check|understand|learn|web)$/.test(String(a[0]))) o(...a); })(console.log);
  global.fetch = async (url, init) => { url = String(url);
    if (url.includes('keyword-questions.json')) return new Response(JSON.stringify({ questions: BANK }));
    if (url.includes('api.anthropic.com')) { const b = JSON.parse(init.body); calls.push(b); return new Response(JSON.stringify({ content: [{ type: 'text', text: reply(b) }] })); }
    throw new Error('unexpected ' + url); };
  const call = async (cq, env = {}, ip = '1.1.1.1') => { const r = await W.fetch(new Request('https://w.dev/check', { method: 'POST', headers: { Origin: ORIGIN, 'Content-Type': 'application/json', 'CF-Connecting-IP': ip }, body: JSON.stringify({ cq, t: '測試的標題', s: '' }) }), { ANTHROPIC_API_KEY: 'k', ...env }); return { status: r.status, j: await r.json().catch(() => null) }; };
  // 1. KV 寫滿或整個壞掉：照樣核對
  const full = { get: async () => null, put: async () => { throw new Error('KV put() limit exceeded for the day.'); } }, dead = { get: async () => { throw new Error('KV down'); }, put: full.put };
  for (const RATE of [full, dead]) for (let i = 0; i < 25; i++) { const r = await call('理事長可以連任幾次', { RATE }, '2.2.2.' + i); assert.equal(r.j.ok, true, 'KV 失敗時應該照常核對'); }
  // 2. 寫入次數：100 次核對最多寫 10 次（以前是 200 次）；次數沒有漏算
  const kv = new Map(); let puts = 0; const RATE = { get: async k => kv.get(k) ?? null, put: async (k, v) => { puts++; kv.set(k, v); } };
  for (let i = 0; i < 100; i++) await call('理事長可以連任幾次', { RATE }, '3.3.3.' + i); assert.ok(puts <= 10, '寫入 ' + puts); assert.equal([...kv.values()][0], '100');
  // 3. 每日上限、每分鐘上限都還有效
  const R2 = { get: async () => null, put: async () => {} }; let ok = 0; for (let i = 0; i < 15; i++) if ((await call('理事長可以連任幾次', { RATE: R2, CHECK_DAILY: '12' }, '4.4.4.' + i)).j.ok) ok++; assert.equal(ok, 12);
  const R3 = { get: async () => null, put: async () => {} }; let slow = 0; for (let i = 0; i < 25; i++) if ((await call('理事長可以連任幾次', { RATE: R3 })).status === 429) slow++; assert.equal(slow, 5);
  // 4. 短名單：比整份題庫少很多，但找得到同一件事的題目；Claude 回報的編號換得回正確的題目
  const listOf = b => b.system[1].text.split('\n').slice(1).map(x => x.replace(/^\d+\. /, '')), last = () => calls[calls.length - 1];
  for (const [q, want] of [['大會紀錄打錯名字已經送出去了怎麼辦', '紀錄寫錯了可以改嗎'], ['我們理事長三月就任期滿了，到現在都沒有要改選的意思', '任期'], ['協會想分出一個新的團體', '分立'], ['開會通知用email寄可以嗎', '通知'], ['會員繳了錢但是沒有填入會申請書算不算會員', '入會申請書']]) {
    reply = b => { const l = b.system[1].text.split('\n').slice(1), i = l.findIndex(x => x.includes(want)); return JSON.stringify({ ok: false, pick: i + 1, near: [i + 1] }); };
    const r = await call(q), l = listOf(last()); assert.ok(l.length >= 300 && l.length <= 1000, q + ' ' + l.length); assert.equal(r.j.verdict, 'swap', q); assert.ok(r.j.pick.includes(want) && BANK.includes(r.j.pick), q + ' → ' + r.j.pick); assert.ok(!last().system[1].cache_control);
  }
  // 5. 接著問的句子：前一題和還原後的句子都拿來找
  await call('（前面問過「協會要解散怎麼辦」；下面這句可能是接著問，也可能是另一件事）剩下的錢呢（小屏把它理解成「解散剩下的錢」）'); assert.ok(listOf(last()).some(x => /解散/.test(x) && /錢|財產/.test(x)));
  // 6. CHECK_TOPK=0：回到整份題庫
  await call('理事長可以連任幾次', { CHECK_TOPK: '0' }); assert.ok(listOf(last()).length >= BANK.length - 5 && last().system[1].cache_control);
  console.log('worker limits: KV failures never stop the check;', puts, 'writes per 100 checks; short list works');
})().catch(e => { console.error(e); process.exit(1); });
