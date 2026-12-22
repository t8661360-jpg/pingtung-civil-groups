'use strict';
/* 看懂民眾打的字（read-question.js）：錯字、簡體、注音文、口頭語。改錯比不改更糟，所以也檢查「不該改的不要改」 */
const assert = require('node:assert/strict'), fs = require('fs'), { read } = require('./read-question.js');
const C = [['協會利案要準備什麼東西', '立案'], ['會圓大會一定要現場開嗎', '會員大會'], ['理是長可以兼總幹事嗎', '理事長'], ['開會通之單一定要寄掛號嗎', '通知'], ['圖計不見了怎麼辦', '圖記'], ['立事會的會議紀錄要送縣府嗎', '理事會'], ['收劇掉了怎麼辦', '收據'], ['張程要怎麼改', '章程'], ['里監事會議多久要開一次', '理監事'], ['协会要怎么改选', '協會要怎麼改選'], ['會計跟出納可以同一個人ㄇ', '嗎'], ['理監事改選ㄉ流程是什麼', '的流程']];
for (const [q, w] of C) assert.ok(read(q).text.includes(w), q + ' → ' + read(q).text);
/* 題庫和知識庫裡的正確句子：不能被「改錯」 */
const bank = JSON.parse(fs.readFileSync(__dirname + '/data/keyword-questions.json', 'utf8')), list = (Array.isArray(bank) ? bank : bank.questions || bank.rows || []).map(x => typeof x === 'string' ? x : x.q || x[0]).filter(Boolean); assert.ok(list.length > 4000);
const changed = list.filter(q => (read(q).fixes || []).length); assert.ok(changed.length <= 25, '題庫裡被改字的太多：' + changed.length);
const rows = JSON.parse(fs.readFileSync(__dirname + '/data/knowledge.json', 'utf8')).rows; let bad = [];
for (const r of rows) { const x = read(r.title); if ((x.fixes || []).length) bad.push(r.title + ' ' + JSON.stringify(x.fixes)); } assert.deepEqual(bad, []);
for (const q of ['要跟誰報稅', '才報了決算', '社籍要怎麼查', '會長可以代表協會嗎', '開會要準備什麼東西', '這樣可以嗎', '我們協會要幹嘛', '理事長往生了', '備查跟核備差在哪', '核備差在哪裡']) assert.equal((read(q).fixes || []).length, 0, q + ' ' + JSON.stringify(read(q).fixes));
assert.ok(read('那個那個就是我們協會想要換那個負責人要怎麼弄').text.length < 20);
console.log('read-question:', C.length, 'typos fixed;', changed.length, 'of', list.length, 'stored questions adjusted; 0 wrong changes in', rows.length, 'knowledge titles');
