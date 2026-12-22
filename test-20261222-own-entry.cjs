/* 2026-12-22：題庫原題優先用它自己的答案（own-entry.js）。
   問句和知識庫的題目一字不差時，要拿到那一則，不能被關鍵字規則帶到旁邊的題目；SKIP 裡的題目才交給規則。 */
const assert = require('node:assert/strict'), fs = require('fs'), zlib = require('zlib'), path = require('path');
const O = require('./own-entry.js'), rows = JSON.parse(fs.readFileSync(path.join(__dirname, 'data/knowledge.json'))).rows;
const laws = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname, 'data/statutes.json.gz')))).laws;
const mine = rows.filter(r => r.cat !== '逐條法規白話導讀'), skip = new Set(O.SKIP.map(O.norm));
// 每一題都找得到自己（同名的取第一則）；跳過名單裡的交給規則
let n = 0; for (const r of mine) { const k = O.norm(r.title); if (k.length < 5) continue; const e = O.find(r.title, rows); if (skip.has(k)) { assert.equal(e, null, r.title); continue; } assert.ok(e && O.norm(e.title) === k, r.title); n++; }
assert.ok(n > 700, '題數不對：' + n);
// 標點、空白、全形半形、適用對象的前綴不影響
assert.equal(O.find('合作社改選之後多久要開第一次理事會、監事會', rows).title, '合作社改選之後，多久要開第一次理事會、監事會？');
assert.ok(/商業團體理監事的任期多久/.test(O.find('商業團體理監事的任期多久？可以連任嗎？', rows).title));
// 只差幾個字的問題不接（交給規則、Claude 判斷），太短的不接
for (const q of ['合作社改選之後要做什麼', '理事會', '會費', '可以捐款嗎']) assert.equal(O.find(q, rows), null, q);
// 跳過名單的題目都還在知識庫裡（題目改名時，名單要跟著改）
const titles = new Set(mine.map(r => O.norm(r.title))); for (const s of O.SKIP) assert.ok(titles.has(O.norm(s)), 'SKIP 裡的題目不在知識庫：' + s);
// 內文引用的條文附上原文；「之」的條號也認得
const st = O.statutesIn('依合作社選舉罷免辦法第6條，原任的主席要召開；另見人民團體法第27條、所得稅法第71條之1。', laws).map(x => x.title);
assert.deepEqual(st.slice(0, 2), ['合作社選舉罷免辦法第6條', '人民團體法第27條']);
const a = O.answerOf('x', O.find('可以要求員工或會員一定要捐款嗎？', rows), laws); assert.ok(a.direct && a.guarded && /不得強制攤派/.test(a.summary) && a.refs[0].source);
console.log('own-entry ok', n);
