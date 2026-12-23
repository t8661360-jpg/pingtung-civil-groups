'use strict';
/* 2026-12-23：Claude 說「題庫沒有一模一樣的題目」時，畫面上的答案要不要留。
   它列的相近題，小屏的答案就是畫面上這一則：留著、開頭說清楚沒有十足把握；其他情形照舊改列選單。
   直接取 answer-check.js 裡的 closest 來測，避免測到另一份寫法。 */
const assert = require('node:assert/strict'), src = require('node:fs').readFileSync(require('node:path').join(__dirname, 'answer-check.js'), 'utf8');
const line = n => { const m = src.match(new RegExp('^  const ' + n + ' = .*$', 'm')); assert.ok(m, '找不到 ' + n); return m[0]; };
const dry = { 理事可以領出席費嗎: '理事、監事是無給職，因執行職務需要可酌發出席費或交通費', 理事長可以報加油錢嗎: '理事長的交通費：要有憑證' };
const make = new Function('answerOf', line('nq') + '\n' + line('closest') + '\nreturn closest;'), closest = make(q => dry[q] || q);
const A = { title: '理事、監事是無給職，因執行職務需要可酌發出席費或交通費', summary: '…' }, r = (o) => Object.assign({ verdict: 'none', by: 'claude', top: [{ q: '理事長可以報加油錢嗎' }, { q: '理事可以領出席費嗎' }] }, o);
assert.equal(closest(A, A.title, r()), true);                                             // 相近題的答案就是這一則：留著
assert.equal(closest(A, '章程要寫什麼', r()), false);                                       // 畫面上是別的答案：照舊改列選單
assert.equal(closest(A, A.title, r({ by: '' })), false);                                   // 備援模型說的不算
assert.equal(closest(A, A.title, r({ verdict: 'swap' })), false);                          // 要換成別題的，走換題的流程
assert.equal(closest(Object.assign({ unanswered: true }, A), A.title, r()), false); assert.equal(closest(null, A.title, r()), false); assert.equal(closest(A, A.title, r({ top: [] })), false);
assert.match(line('NEAREST'), /沒有十足把握/); assert.match(src, /noAnswer\(raw, r\.top, lu, kind === 'miss', near, known \? a : kind === 'answer' && closest\(a, title, r\)/);
console.log('nearest: the closest rule stays on screen with a caution');
