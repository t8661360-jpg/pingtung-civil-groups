'use strict';
/* 一次問好幾件事（multi-ask.js）：拆題和「有沒有講到這一件」的判斷 */
const assert = require('node:assert/strict'), M = require('./multi-ask.js'), n = q => { const p = M.split(q); return p ? p.map(x => x.say) : null; };
const TWO = [['會員大會要多少人到才能開，然後改章程要多少人同意', 2], ['理事長可以連任幾次，那理事咧', 2], ['我們快要改選了，通知要幾天前寄，還要準備什麼資料', 2], ['協會會員大會多久開一次？公會呢？', 2], ['會費想漲價，要誰決定，要不要跟縣府講', 2], ['想成立協會要找幾個人，大概要花多少錢', 2], ['社區發展協會跟農會合辦活動 經費可以由協會出嗎 要開理事會嗎', 2], ['總幹事是誰聘的，可以由理事長的太太當嗎', 2], ['成立協會要幾個人，要花多少錢，要多久', 3], ['審查一定21日核准嗎 審查一定21日核准嗎 勸募審查要幾天', 2]];
for (const [q, k] of TWO) assert.equal((n(q) || []).length, k, q + ' ' + JSON.stringify(n(q)));
/* 只有一個問題的不拆：前因後果、是非附問、兩個選項 */
for (const q of ['協會多久要改選一次', '理事長生病住院三個月，會務要怎麼辦', '開會通知要寄掛號，還是平信就好', '會員大會用視訊開，這樣可以嗎', '我們協會好幾年沒改選了，現在要怎麼辦', '前任理事長什麼都沒交接，我要怎麼辦', '合作社理事會人沒到齊怎麼辦', '會員大會流會了，怎麼辦', '剛接理事長完全不懂，我要先做什麼', '我們協會去年收入有三十幾萬，支出二十幾萬，剩下的錢可以發給幹部當獎金嗎，還是一定要留著', '理事長咧欲換人，愛去縣府辦啥物']) assert.equal(n(q), null, q + ' ' + JSON.stringify(n(q)));
/* 答案有沒有講到這一件 */
const A = (title, summary) => ({ title, summary: summary || '' }), F = (a, q) => M.fit(a, q, '');
assert.ok(F(A('理事長連任以一次為限，最多連續當兩屆'), '理事長可以連任幾次') > 0.6);
assert.ok(F(A('可以：協會的錢可以存在農會，要用協會的名義開戶'), '巡守隊隊長可以兼嗎') < 0.45);
assert.ok(!M.whoOk(A('協會理事、監事是無給職'), '總幹事可以領薪水嗎')); assert.ok(M.whoOk(A('協會的幹事（工作人員）可以領薪水'), '總幹事可以領薪水嗎'));
/* 常見名詞先切開，不會切出「社監」「辦理」這種假關鍵字；答案完全沒提到問的那件事，就不算有回答 */
assert.ok(!M.words('合作社監事可以查帳嗎').includes('社監')); assert.ok(!M.words('協會辦理事長選舉').includes('辦理'));
assert.ok(F(A('合作社監事可以查帳：監事監查是法定職權'), '合作社監事可不可以不來開大會') < 0.42); assert.ok(!M.whoOk(A('合作社監事可以查帳'), '合作社監事可不可以不來開大會'));
assert.ok(F(A('勸募許可由誰核發：活動所在地的縣（市）政府'), '退款誰負責') < 0.42);
assert.ok(F(A('理事長連任以一次為限，最多連續當兩屆', '當選一屆後，最多再連續當選一屆。'), '任期是幾年') <= 0.6); assert.ok(F(A('一般協會理監事任期：最長四年'), '任期是幾年') > 0.6);
/* 整句還原與挑選：用假的題庫驗證流程 */
const bank = { '理事長可以連任幾次': A('理事長連任以一次為限', '連任以一次為限（人民團體法第20條）。'), '理事可以連任幾次': A('理事、監事可以連選連任，沒有次數限制', '連選得連任。'), '會員大會多久開一次': A('會員大會每年一次', '每年召開一次。') };
const h = { core: { plan: (t, st) => /^那?理事[咧呢]/.test(t) ? { type: 'follow', kind: 'swap', text: '理事可以連任幾次' } : { type: 'pass' }, coreOf: t => t.replace(/可以|幾次|多久|嗎|怎麼/g, ''), entsOf: () => [], hasTopic: () => true, own: t => t.length, groupsIn: () => [] }, bank: [], LU: {}, dry: () => '', dryText: () => '', has: () => false, lookup: q => bank[q.replace(/[？?]/g, '')] || null, now: 0 };
const r = M.resolve('理事長可以連任幾次，那理事咧', h); assert.equal(r.parts[0].ans.title, '理事長連任以一次為限'); assert.equal(r.parts[1].ans.title, '理事、監事可以連選連任，沒有次數限制'); assert.equal(r.parts[1].full, '理事可以連任幾次');
assert.equal(M.resolve('理事長可以連任幾次', h), null); { const x = M.resolve('理事長可以連任幾次，那理事咧', Object.assign({}, h, { has: () => true })); assert.ok(x.exact && x.parts.length === 2); } // 題庫裡一字不差：先試原本的流程，只列得出選單時才拆開
/* 後面那一件沒再講是哪一種團體：沿用前面講的；合作社的問題不能拿協會的規定來答 */
{ const b2 = { '合作社理事可以領出席費嗎': A('合作社理事、監事是無給職', '合作社法。'), '理事主席可以領薪水嗎': A('協會理事、監事是無給職', '社會團體。') }, h2 = Object.assign({}, h, { core: Object.assign({}, h.core, { plan: () => ({ type: 'pass' }) }), lookup: q => b2[q.replace(/[？?]/g, '')] || null }), x = M.resolve('合作社理事可以領出席費嗎，理事主席可以領薪水嗎', h2); assert.ok(x.parts[0].ans); assert.ok(!x.parts[1].ans || !/^協會/.test(x.parts[1].ans.title), JSON.stringify(x.parts[1].ans)); }
/* 知識庫裡標題就是兩個問題的條目：照原本的流程 */
assert.ok(M.resolve('合作社的清算人由誰擔任？什麼時候要報備？', Object.assign({}, h, { two: () => true })).exact);
/* 2026-12-23：「協會理事長又是怎樣」「合作社理事也一樣嗎」＝換一個對象再問一次；一句話裡只有一件事的不受影響 */
assert.equal(M.split('公會理事長可以連任嗎，協會理事長又是怎樣')[1].say, '協會理事長呢'); assert.equal(M.split('協會理事任期幾年，合作社理事也一樣嗎')[1].say, '合作社理事呢'); assert.equal(M.split('公會會員欠會費可以停權嗎，協會也可以這樣做嗎')[1].say, '協會呢'); assert.equal(M.split('會費可以不繳嗎，不繳會怎樣')[1].say, '不繳會怎樣');
assert.ok(F(A('協會可以登記為社團法人：先經縣府核准立案，再向法院聲請登記', '向法院聲請登記。'), '要換嗎') < F(A('法人登記證書：查到的法規沒有寫有效期限；但登記的事項有變，要向法院辦變更登記', '變更登記。'), '要換嗎'));
/* 前面問的是合作社：後面那一件不能拿協會的規定來答 */
{ const b3 = { '合作社監事可以解除職權嗎': A('合作社監事解除職權：依全體社員算', '合作社法。'), '可以把另一個監事一起換掉嗎': A('協會理事長可以同時擔任其他團體的理監事', '人民團體法。合作社另有規定。') }, h3 = Object.assign({}, h, { core: Object.assign({}, h.core, { plan: () => ({ type: 'pass' }) }), lookup: q => b3[q.replace(/[？?]/g, '')] || null }), x = M.resolve('合作社監事可以解除職權嗎，可以把另一個監事一起換掉嗎', h3); assert.equal(x.parts[1].ans, undefined); }
assert.ok(F(A('補助可以付人事費嗎：工作津貼不補助；研習活動的講師鐘點費可以申請', '屏東縣政府補助要點規定，工作津貼不予補助。'), '協會要請專職會計 薪水可以用政府補助來付嗎') >= 0.42);
assert.equal(M.split('想跟幾個朋友組一個愛狗的社團，要去哪裡辦'), null); assert.equal(M.split('要找幾個朋友才可以成立協會，要多久')?.length, 2);
/* 2026-12-23：「第一次改選」的「第一次」不是開場白；「我想知道財報…」接著問的那一件，主詞是財報，不是「我想知道財報」 */
assert.equal(M.split('第一次改選要準備什麼，候補理事一定要選嗎')[0].say, '第一次改選要準備什麼'); assert.equal(M.split('請問第一，會費要繳多少，第二，不繳會怎樣')[0].say, '會費要繳多少'); assert.equal(M.split('第一個問題是會費要繳多少，第二個問題是不繳會怎樣')[1].say, '不繳會怎樣');
{ const ps = M.split('我想知道財報什麼時候要送，要送哪幾張'); assert.equal(ps.length, 2); assert.ok(M.candidates(ps[1], 1, ps, h).includes('財報要送哪幾張'), JSON.stringify(M.candidates(ps[1], 1, ps, h))); }
console.log('multi-ask: split, restore and fit work');
