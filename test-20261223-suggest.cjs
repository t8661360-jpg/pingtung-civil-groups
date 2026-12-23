/* 邊打邊提示（suggest.js、data/suggest.json）與找書表（forms-find.js） */
const assert = require('assert'), fs = require('fs'), path = require('path');
const S = require('./suggest.js'), F = require('./forms-find.js'), R = require('./read-question.js');
const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, f), 'utf8'));
const rows = read('data/suggest.json').rows, files = read('data/forms-catalog.json').files, coop = read('data/coop/catalog.json').files, groups = read('data/directory.json').rows;
const src = fs.readFileSync(path.join(__dirname, 'scripts/site-smoke.mjs'), 'utf8'), at = src.indexOf('const CHECKS = [');
const bank = new Set(Function(src.slice(at, src.indexOf('\n];', at) + 3).replace('const CHECKS =', 'return'))().map(c => c[0].replace(/[?？。!！]+$/, '').trim()));
let n = 0; const ok = (v, m) => { assert(v, m); n++; };

/* 清單本身：每一題都在檢查清單裡（答案改了會被發現），而且是看得懂的正常問句 */
ok(rows.length > 2500, '題目太少：' + rows.length);
for (const [q, g] of rows) { ok(bank.has(q), '不在檢查清單：' + q); ok(typeof g === 'number' && q.length <= 24 && !/[ㄅ-ㄩ们这费报给吗变]/.test(q), q); }
ok(new Set(rows.map(r => r[0])).size === rows.length, '有重複的題目');

S.build(rows); const fix = t => R.read(t).typo, find = (t, k) => S.find(t, k || 5, fix);
/* 打兩個字，最常問的要排在前面 */
for (const [t, want] of [['改選', '改選要準備什麼'], ['會費', '會費可以調漲嗎'], ['理事長辭', '理事長辭職怎麼辦'], ['解散', '協會怎麼解散'], ['補助核', '補助核銷要附什麼'], ['章程', '章程怎麼修改'], ['志工', '志工要保險嗎'], ['委託書', '委託書怎麼寫'], ['公會', '公會一定要加入嗎'], ['合作社', '合作社多久要改選'], ['同票', '選舉票數相同怎麼辦'], ['會長過世', '理事長過世怎麼辦'], ['成立社團', '怎麼成立協會'], ['年底', '年底要送什麼資料給縣府'], ['郵寄', '文件可以郵寄嗎'], ['統編', '協會怎麼申請統編']]) ok(find(t).includes(want), t + ' → ' + find(t).join('、'));
/* 注音還沒選字、空白、標點都不影響 */
ok(find('改選ㄧㄠ').join() === find('改選').join(), '注音'); ok(find(' 改 選，').join() === find('改選').join(), '空白');
/* 沒有提到合作社、公會時，前三題是一般協會的 */
for (const t of ['改選', '理事長', '會費', '監事', '解散', '決算']) for (const q of find(t, 3)) ok(!/合作社|社員|公會|工會/.test(q), t + ' → ' + q);
/* 同一則答案只列一次；整句打完就不再列同一題；太短、不相干的不列 */
for (const t of ['改選', '理事長', '補助', '會員大會']) { const g = new Map(rows.map(r => [r[0], r[1]])), l = find(t, 7).map(q => g.get(q)); ok(new Set(l).size === l.length, t); }
ok(!find('改選要準備什麼').includes('改選要準備什麼')); ok(!find('改').length); ok(!find('今天天氣如何啊').length, find('今天天氣如何啊').join()); ok(find('我們協會想要改選理監事但是理事長一直不想開會大家都不知道怎麼辦才好').length === 0);
/* 團體名稱 */
ok(S.groups('登山', groups).length === 2); for (const t of ['協會', '理事長', '改選', '會員', '怎麼成立', '台灣']) ok(!S.groups(t, groups).length, t);
ok(!S.groups('登山', [{ n: '屏東縣登山會', s: '已解散' }]).length, '已解散的不列');
/* 書表 */
for (const [t, want] of [['委託書', '委託書格式'], ['委託書怎麼寫', '委託書格式'], ['章程範本', '組織章程'], ['開會通知單', '開會通知書格式'], ['會員名冊', '會員名冊'], ['移交清冊', '移交清冊'], ['會議紀錄', '無改選會員大會會議紀錄範本(簽到表另附)'], ['辭職書', '辭職書']]) ok(S.papers(t, files, 1)[0] === want, t + ' → ' + S.papers(t, files, 1));
for (const t of ['改選', '理事長', '會費', '補助', '解散']) ok(!S.papers(t, files, 1).length, t);
/* 每個月的開頭題目都在清單裡 */
for (let m = 1; m <= 12; m++) for (const q of S.start(m)) ok(rows.some(r => r[0] === q), m + '月 ' + q);

/* 找書表 */
const ff = t => F.find(t, files, coop);
for (const [t, want] of [['委託書', '委託書格式'], ['簽到表', '會員大會簽到簿'], ['選票', '選舉票範例'], ['選票', '選舉及罷免票範例'], ['交接', '移交清冊'], ['決算', '6項財務報表'], ['預算', '年度經費收支預算表'], ['大會紀錄', '無改選會員大會會議紀錄範本(簽到表另附)'], ['理事會紀錄', '無改選理監事會議紀錄(簽到表另附)'], ['開會通知單', '開會通知書格式'], ['理事長當選證書', '申請理事長當選證明書表'], ['會址同意書', '會址同意書格式'], ['辭呈', '辭職書'], ['章程對照表', '章程修改條文對照表']]) ok(ff(t).people.some(x => x.name === want), t + ' → ' + ff(t).people.map(x => x.name).join('、'));
for (const t of ['切結書', '租賃契約', '怎麼辦', '好']) ok(!ff(t).people.length, t + ' → ' + ff(t).people.map(x => x.name).join('、'));
ok(!/公文|呈報/.test(ff('會議紀錄').people[0].name)); ok(ff('委託書').coop.length > 0 && ff('章程').coop.length > 0);
/* 下載編號要對到同一個檔案 */
for (const t of ['委託書', '會議紀錄', '選票', '財務報表']) { const r = ff(t); for (const x of r.people) ok(files[x.i].name.startsWith(x.name), x.name); for (const x of r.coop) { const f = coop.filter(c => c.category === x.cat)[x.j]; ok(f && f.name.includes(x.name.split('：')[0].slice(0, 6)), JSON.stringify(x) + ' ' + (f && f.name)); } }
ok(!files.filter((f, i) => ff('籌備').people.some(x => x.i === i)).some(f => /承化社/.test(f.name)), '別人協會的實例不列');
console.log('suggest and forms finder:', n, 'checks passed');
