// 量「答案顯示前的雲端把關」（Worker POST /check）準不準，決定能不能把 index.html 的 answer-check 改成 on。
// 用法（Worker 部署好之後，在自己的電腦執行；需要 Node 18 以上）：
//   node scripts/answer-check-eval.mjs [每組題數，預設 120] [Worker 網址，預設讀 index.html 的 semantic-endpoint]
// 題組（都用網站本身已核對的規則答案，不需要瀏覽器）：
//   對題組：全站檢查 CHECKS 的問題，規則答案確實含有預期字詞 → 應該判 ok（判錯＝誤擋）
//   錯題組：同一題配上「另一題的答案」，兩題有相同的泛詞（理事會、會員…）但問的是不同件事 → 應該判不是 ok（判 ok＝漏放）
//           另外固定放入已知答非所問的實例（例如常務監事加入其他公會卻答理事會開會人數）
// 上線門檻建議：誤擋率 2% 以下、漏放率 25% 以下。Worker 每個 IP 每分鐘限 20 次，所以這支程式每 3.2 秒送一題。
// 會用掉當天的把關額度（預設每天 1,200 次）：120 題一組大約用 240 次。
import fs from 'fs';
import path from 'path';
import { createRequire } from 'module';
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const require = createRequire(path.join(ROOT, 'x.js'));
const RF = require(path.join(ROOT, 'round-fixes.js'));
const N = Number(process.argv[2]) || 120;
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const BASE = (process.argv[3] || (html.match(/<meta name="semantic-endpoint" content="([^"]*)"/) || [])[1] || '').replace(/\/+$/, '');
if (!BASE) { console.error('找不到 Worker 網址'); process.exit(1); }

const src = fs.readFileSync(path.join(ROOT, 'scripts', 'site-smoke.mjs'), 'utf8');
const st = src.indexOf('[', src.indexOf('const CHECKS = ['));
let d = 0, en = st; for (; en < src.length; en++) { if (src[en] === '[') d++; else if (src[en] === ']' && !--d) break; }
const CHECKS = (0, eval)(src.slice(st, en + 1));
const text = a => [a.title, a.summary, (a.notes || []).join('')].join('');
const pool = [];
for (const [q, exp] of CHECKS) {
  let a; try { a = RF.verifiedRoundAnswer(q); } catch (e) { continue; }
  if (!a || typeof a !== 'object' || !a.title || /難倒小屏|您是不是要問/.test(a.title)) continue;
  const exps = Array.isArray(exp) ? exp : [exp];
  if (exps.every(e => text(a).includes(e))) pool.push({ q, a });
}
// 固定的亂數，讓每次量的題目一樣，前後可以比較
let seed = 20261213; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const shuffle = arr => { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; };
const WEAK = ['理事會', '監事會', '會員大會', '理事長', '總幹事', '會員', '社員', '理事', '監事', '會費', '章程', '選舉'];
const pos = shuffle(pool.slice()).slice(0, N);
const neg = [{ q: '常務監事未經理事會同意，擅自加入其他商業同業公會', a: { title: '理事會、監事會的決議門檻：出席過半數或較多數同意', summary: '依人民團體法第29條，理事會、監事會須有理事、監事過半數之出席，出席人數較多數之同意行之。' } }];
for (const x of shuffle(pool.slice())) {
  if (neg.length >= N) break;
  const w = WEAK.find(k => x.q.includes(k)); if (!w) continue;
  const y = pool.find(z => z !== x && z.q.includes(w) && z.a.title !== x.a.title && !z.q.includes(x.q.slice(0, 6)) && rnd() < 0.3);
  if (y) neg.push({ q: x.q, a: y.a });
}
if (process.env.DRY) { console.log('對題組', pos.length, '錯題組', neg.length); for (const x of neg.slice(0, 6)) console.log(' ', x.q, '→', x.a.title); process.exit(0); }
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function check(q, a) {
  for (let k = 0; k < 3; k++) {
    try {
      const r = await fetch(BASE + '/check', { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: JSON.stringify({ q, t: a.title, s: String(a.summary || '').slice(0, 300) }) });
      const j = await r.json().catch(() => null);
      if (r.status === 429) { await sleep(15000); continue; }
      return j;
    } catch (e) { await sleep(3000); }
  }
  return null;
}
const res = { pos: { ok: 0, swap: 0, none: 0, fail: 0 }, neg: { ok: 0, swap: 0, none: 0, fail: 0 } }, wrong = [], ms = [];
for (const [kind, list] of [['pos', pos], ['neg', neg]]) {
  for (const x of list) {
    const t0 = Date.now(); const j = await check(x.q, x.a); ms.push(Date.now() - t0);
    const v = j && j.ok ? j.verdict : 'fail'; res[kind][v]++;
    if (j && !j.ok && j.why === 'cap') { console.error('當天額度用完，先停在這裡'); break; }
    if ((kind === 'pos' && v !== 'ok' && v !== 'fail') || (kind === 'neg' && v === 'ok')) wrong.push({ kind, q: x.q, title: x.a.title, v, pick: j && j.pick });
    process.stdout.write(kind === 'pos' ? (v === 'ok' ? '.' : 'x') : (v === 'ok' ? 'x' : '.'));
    await sleep(3200);
  }
  process.stdout.write('\n');
}
const P = res.pos, G = res.neg, pn = P.ok + P.swap + P.none, gn = G.ok + G.swap + G.none;
ms.sort((a, b) => a - b);
console.log('對題組', P, '誤擋率', pn ? (100 * (P.swap + P.none) / pn).toFixed(1) + '%' : '-');
console.log('錯題組', G, '漏放率', gn ? (100 * G.ok / gn).toFixed(1) + '%' : '-');
console.log('等待時間 中位數', ms[Math.floor(ms.length / 2)], 'ms，9 成在', ms[Math.floor(ms.length * 0.9)], 'ms 以內');
console.log('判錯的題目（前 30 題）：');
for (const w of wrong.slice(0, 30)) console.log(' ', w.kind === 'pos' ? '誤擋' : '漏放', w.v, '｜', w.q, '→', w.title, w.pick ? '（改選：' + w.pick + '）' : '');
fs.writeFileSync(path.join(ROOT, 'verify', 'answer-check-eval-latest.json'), JSON.stringify({ at: new Date().toISOString(), base: BASE, res, wrong }, null, 1));
