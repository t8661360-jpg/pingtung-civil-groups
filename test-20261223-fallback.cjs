'use strict';
/* Claude 連不上、改由備援模型核對時（2026-12-23）：句型寫得很窄、逐條對過法規的答案要標 strict，備援模型不能換掉；一般規則的答案不標 */
const assert = require('node:assert/strict'), fs = require('fs');
const { gap } = require('./gap-answers.js'), F = require('./fact-calc.js');
for (const q of ['改選後舊的理事長還可以簽公文嗎', '法人登記證書過期了嗎，要換嗎', '協會可以做網站嗎']) assert.equal(gap(q).strict, true, q);
for (const q of ['31個人可以成立協會嗎', '我們社團現在只剩18個會員還可以繼續嗎']) assert.equal(F.factCalc(q).strict, true, q);
const ac = fs.readFileSync(__dirname + '/answer-check.js', 'utf8'), mq = fs.readFileSync(__dirname + '/multi-ask.js', 'utf8');
assert.match(ac, /r\.by !== 'claude' && kind === 'answer' && a && a\.strict/); assert.match(mq, /r\.by !== 'claude' && p\.ans && p\.ans\.strict/); assert.match(mq, /if \(p\.twin(?: \|\| p\.reasoned)?\) return;/);   /* 2026-12-26：照條文算出來的那幾件也不送雲端核對 */
/* 一次問兩件事的句子不能放進題庫：題庫裡一字不差的句子會直接回答，不會分開回答 */
const src = fs.readFileSync(__dirname + '/scripts/site-smoke.mjs', 'utf8'), i = src.indexOf('const CHECKS = ['); const CH = Function(src.slice(i, src.indexOf('\n];', i) + 3) + '\nreturn CHECKS')();
assert.ok(!CH.some(c => c[0] === '理事長可以連任幾次，理事呢，也有限制嗎'));
console.log('fallback judge: strict answers are kept;', CH.length, 'checks');
