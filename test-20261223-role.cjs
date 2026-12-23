/* 民眾先說自己的職務（「我是監事」「我剛當選理事長」）：聽得懂、記得住，下一句的「我」知道是誰 */
const assert = require('assert'), fs = require('fs');
const D = require('./dialogue.js'), W = require('./which-matter.js');
const bank = JSON.parse(fs.readFileSync(__dirname + '/data/keyword-questions.json', 'utf8')).questions, B = new Set(bank.map(D.bare));
let n = 0; const ok = (c, m) => { n++; assert(c, m); };
const YES = [
  ['我是新任理事長', '理事長', true], ['我剛當選理事長', '理事長', true], ['我是新的會計', '會計', true], ['我剛當監事', '監事', true], ['我第一次當理事', '理事', true],
  ['我剛接總幹事', '總幹事', true], ['我是剛上任的理事長，什麼都不懂', '理事長', true], ['我是社區發展協會的新任理事長', '理事長', true], ['我被選為監事', '監事', true], ['您好，我是新來的總幹事', '總幹事', true], ['我是新加入的會員', '會員', true],
  ['我是協會的會計', '會計', false], ['我是會員', '會員', false], ['我是理事', '理事', false], ['我是理事長', '理事長', false], ['我是志工', '志工', false], ['我是這屆的常務監事', '監事', false], ['我是社區發展協會的總幹事', '總幹事', false], ['我是發起人', '發起人', false], ['我是里長', '里長', false], ['我是村長', '里長', false], ['我是總幹事啦', '總幹事', false],
];
for (const [q, k, f] of YES) { const r = D.selfRole(q); ok(r && r.k === k && r.fresh === f, q + ' → ' + JSON.stringify(r)); }
// 不是在介紹自己的職務：不能搶走原本的問題
for (const q of ['我是理事長的太太', '我是會員可以查帳嗎', '我當選理事長要做什麼', '我是合作社的理事', '我不是會員', '我加入協會了', '我是老師', '我做理事長做了八年', '我是會員但是沒繳錢', '我想當理事長', '我不想當理事長了', '我可以當監事嗎', '我是公會的理事長', '我們理事長辭職了', '我是理事但是常常沒空去開會，會不會被解職']) ok(!D.selfRole(q), q + ' 不該當成介紹職務');
// 每個職務列出來的問題，都要是題庫裡已核對的題目
for (const [k, l] of Object.entries(D.ROLE_ASK)) { ok(l.length >= 4, k); for (const [, q] of l) ok(B.has(D.bare(q)), k + '「' + q + '」不在題庫'); }
for (const k of new Set(Object.values(D.ROLE_ASK).length ? Object.keys(D.ROLE_ASK) : [])) ok(D.ROLE_ASK[k].every(x => x.length === 2), k);
for (const [k, q] of Object.entries(D.ROLE_START)) ok(B.has(D.bare(q)), k + '「' + q + '」不在題庫');
// 對話：說過職務，下一句的「我」換成那個職務
const now = Date.now(), dry = q => ({ 監事可以查帳嗎: '監事可以查帳：協會的財務查核本來就是監事會的工作', 監事想辭職: '監事要辭職：書面提出', 監事不想做了怎麼辦: '理事、監事辭職：書面提出' }[q] || '');
const st = { prev: null, last: null, group: '', groupSrc: '', turn: null, role: { k: '監事', w: '監事', at: now } }, h = { bank, dry, has: q => B.has(D.bare(q)), auto: false, now, WM: W };
let p = D.plan('我是監事', { prev: null }, h); ok(p.type === 'act' && p.act === 'role' && p.aspect.k === '監事', '我是監事');
p = D.plan('我是新任理事長', { prev: null }, h); ok(p.type === 'fixed' && p.text === '新任理事長要做什麼' && p.role.k === '理事長', '我是新任理事長');
p = D.plan('我是社區發展協會的總幹事', { prev: null }, h); ok(p.act === 'role' && p.aspect.group === '社區發展協會', '社區發展協會的總幹事');
p = D.plan('我是合作社的理事', { prev: null }, h); ok(p.type === 'self' && p.group === '合作社', '合作社的理事照合作社的規定');
p = D.plan('我可以查帳嗎', st, h); ok(p.how === 'role' && p.text === '監事可以查帳嗎', JSON.stringify(p));
p = D.plan('我想辭職', st, h); ok(p.how === 'role' && p.text === '監事想辭職', JSON.stringify(p));
p = D.plan('我不想做了', st, h); ok(p.how === 'role' && p.text === '監事不想做了怎麼辦', JSON.stringify(p));
p = D.plan('我可以查帳嗎', Object.assign({}, st, { role: null }), h); ok(p.how !== 'role', '沒說過職務就不換');
p = D.plan('銀行要改什麼', Object.assign({}, st, { role: { k: '理事長', w: '理事長', fresh: true, at: now } }), h); ok(/銀行印鑑/.test(p.text), JSON.stringify(p));
console.log('test-20261223-role: ' + n + ' 項通過');
