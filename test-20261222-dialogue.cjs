// 對話層（dialogue.js）：口語反應、接著上一題的省略句、團體類型記憶。不開瀏覽器、不連網。
const assert = require('node:assert/strict');
const D = require('./dialogue.js'), L = require('./local-understand.js');
const bank = require('./data/keyword-questions.json').questions;
const has = q => bank.some(x => D.bare(x) === D.bare(q));

// 一、口語反應：整句都只是在反應，才算
const ACT = {
  greet: ['你好', '安安', '在嗎', '早安'], bye: ['再見', '掰掰', '拜拜囉'], thanks: ['謝謝你', 'OK 謝啦', '好的，謝謝', '了解了', '沒有了'],
  wrong: ['你說的不是我要問的', '答非所問', '不是這個意思', '都不是', '沒有回答到我的問題'], complain: ['好笨喔', '這個網站真難用'],
  ability: ['你會做什麼', '可以問你什麼', '這個要怎麼用'], intro: ['我想問協會的事', '請問一下', '我有問題想問'],
  yesno: ['所以到底可以還是不可以', '到底行不行'], next: ['所以我現在要先做什麼', '然後呢', '接下來呢'], more: ['還有什麼要注意的嗎', '還有嗎'], repeat: ['再說一次', '上一題的答案'],
  human: ['我要找真人', '電話幾號', '有沒有人可以直接問', '要打給誰'], sample: ['有範本嗎', '有沒有現成的可以抄', '去哪裡下載'],
  simplify: ['看不懂，可以講簡單一點嗎', '蛤 什麼意思', '可以用白話講嗎', '重點是什麼'], source: ['法條在哪裡', '依據是哪一條', '哪一條規定的'], certain: ['你確定嗎', '真的假的', '這樣對嗎'],
};
for (const [k, a] of Object.entries(ACT)) for (const q of a) assert.equal(D.actOf(q), k, q);
// 題庫和全站檢查的題目，一題都不能被當成「只是在反應」
const src = require('fs').readFileSync(__dirname + '/scripts/site-smoke.mjs', 'utf8'), a0 = src.indexOf('const CHECKS = [');
const CHECKS = Function(src.slice(a0, src.indexOf('\n];', a0) + 3).replace('const CHECKS =', 'return'))().map(c => c[0]);
const wrongly = [...new Set([...bank, ...CHECKS])].filter(q => !has(q) || true).filter(q => (D.actOf(q) || D.correction(q) || D.selfGroup(q)) && !/^(?:謝謝|你好|再見|哈囉)/.test(q));
assert.deepEqual(wrongly, [], '題目被誤認成口語反應');

// 二、先否定再講清楚：取後面真正的問題
assert.equal(D.correction('不是啦我是要問租辦公室'), '租辦公室');
assert.equal(D.correction('我的意思是理事可不可以請假'), '理事可不可以請假');
assert.equal(D.correction('不是說協會成立第一年都不用開會員大會嗎'), '');

// 三、說明自己是哪一種團體
assert.equal(D.selfGroup('我們是合作社'), '合作社'); assert.equal(D.selfGroup('我是社區發展協會的總幹事'), '社區發展協會');
assert.equal(D.selfGroup('不是協會，是合作社'), '合作社'); assert.equal(D.selfGroup('我是理事長'), '');

// 四、上一題的主題
for (const [q, w] of [['協會要解散怎麼辦', '協會解散'], ['要怎麼申請補助', '申請補助'], ['會議記錄要寫什麼', '會議紀錄'], ['財務報表要送幾份', '財務報表'], ['理事長要辭職', '理事長辭職'], ['合作社多久要開一次社員大會', '合作社開社員大會']]) assert.equal(D.coreOf(q), w, q);

// 五、接著上一題的句子要還原成完整問句（dry：站內規則有沒有直接答案；這裡用題庫有沒有相近題代替）
const now = 1e12, st = (q, title, more) => Object.assign({ prev: { q, title: title || '', root: q, at: now - 1000 }, group: '', groupSrc: '' }, more);
const plan = (raw, s, o) => D.plan(raw, s, Object.assign({ bank, LU: L, has, now }, o));
const follow = (prev, raw, re, title, more) => { const p = plan(raw, st(prev, title, more)); assert.equal(p.type, 'follow', prev + ' → ' + raw + '：' + p.type); assert.match(p.text, re, raw + ' → ' + p.text); };
follow('理事長可以連任嗎', '那理事呢', /^理事可以連任嗎$/, '理事長連任以一次為限：連續做滿兩任');
follow('理事長可以連任嗎', '監事也一樣嗎', /^監事可以連任嗎$/, '一般協會理事、監事：原則上連選得連任');
follow('會員大會要幾天前通知', '那理事會呢', /^理事會(?:要幾天前通知|通知要幾天前)$/);
follow('協會要解散怎麼辦', '要多久', /^協會解散要多久$/);
follow('協會要解散怎麼辦', '剩下的錢呢', /解散.*剩下的(?:錢|財產)/);
follow('我想成立協會', '要幾個人', /成立協會要幾個人/);
follow('協會要換會址', '要準備哪些東西', /換會址要準備哪些東西|會址變更/);
follow('協會要換會址', '要不要開大會', /會址.*大會/);
follow('監事可以做什麼', '那他可以查帳嗎', /^監事可以查帳嗎$/);
follow('監事可以查帳嗎', '理事長不給看怎麼辦', /查帳/);
follow('合作社多久要開一次社員大會', '那理事會呢', /^合作社.*理事會/);
follow('屏東市有幾個社區發展協會', '那潮州呢', /^潮州有幾個社區發展協會$/);
follow('理事任期幾年', '那監事呢', /^合作社監事任期幾年$/, '', { group: '合作社', groupSrc: 'self' });
// 本身就完整的問題，不套上一題
for (const q of ['理事長可以兼總幹事嗎', '會員大會要多少人出席才能開', '協會可以買房子嗎', '改選要準備哪些文件']) assert.equal(plan(q, st('協會要解散怎麼辦')).type, 'pass', q);
// 句子自己已經把事情講清楚：不管上一題問什麼，都當成新的問題（12/22 正式網站實測，曾被接成「補助向屏東縣政府的哪個單位申請縣府要我們補正資料…」）
for (const [prev, q] of [['補助要向屏東縣政府的哪個單位申請？', '縣府要我們補正資料，如果一直沒補會怎麼樣'], ['理事長任期還沒到，可以提前改選嗎，要報縣府嗎', '縣府說我們的資料要補正，沒補會怎樣'], ['協會要解散怎麼辦', '講師費要扣稅嗎'], ['協會要解散怎麼辦', '辦中秋晚會可以摸彩嗎，獎品要不要扣稅'], ['志工要出具良民證嗎', '員工未滿5人，勞保不強制，就沒有其他投保責任了嗎？'], ['志工做事被罵怎麼辦', '協會請人要幫他保勞健保嗎'], ['舊的帳本可以丟掉嗎', '沒有收入也要報財報嗎'], ['會員大會怎麼開', '開會的時候有人一直錄影可以制止嗎']])
  assert.equal(plan(q, st(prev, '有答案')).type, 'pass', prev + ' ▶ ' + q + '：' + JSON.stringify(plan(q, st(prev, '有答案'))));
// 任意兩題題庫原題接連著問，後面那一題都不能被改掉
{ let seed = 5, n = 0; const rnd = k => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed % k; }; for (let i = 0; i < 1500; i++) { const a = bank[rnd(bank.length)], b = bank[rnd(bank.length)], r = plan(b, st(a, '有答案')); if (r.type === 'follow' && !['swap', 'pronoun', 'this'].includes(r.kind)) { n++; console.log(a, '▶', b, '⇒', r.text); } } assert.equal(n, 0); }
follow('請員工要保勞保嗎', '那他可以兼理事嗎', /^員工可以兼理事嗎$/);
follow('理事長辭職了怎麼辦', '要多久內補選', /補選/);
// 隔太久、自動檢查、分流選單的內部字句：照原本流程
assert.equal(plan('要多久', { prev: { q: '協會要解散怎麼辦', at: now - 40 * 60e3 }, group: '' }).type, 'pass');
assert.equal(plan('要多久', st('協會要解散怎麼辦'), { auto: true }).type, 'pass');
assert.equal(plan('櫃檯確認協會會址:same', st('協會要換會址')).type, 'pass');

// 六、說過是合作社，後面沒講清楚的題目就用合作社的規定；講清楚的不動
let p = plan('理事任期幾年', { prev: null, group: '合作社', groupSrc: 'self' }); assert.deepEqual([p.type, p.text], ['group', '合作社理事任期幾年']);
p = plan('會員大會要多少人到', { prev: null, group: '合作社', groupSrc: 'self' }); assert.equal(p.text, '合作社社員大會要多少人到');
assert.equal(plan('協會理事長可以連任嗎', { prev: null, group: '合作社', groupSrc: 'self' }).type, 'pass');
// 社區發展協會沒有專屬答案時，用一般協會的答案，不硬加
p = plan('收據弄丟了可以補開嗎', { prev: null, group: '社區發展協會', groupSrc: 'self' }, { dry: q => (/社區/.test(q) ? '' : '有答案') }); assert.equal(p.type, 'pass');
assert.deepEqual([D.nthOf('第二個'), D.nthOf('2'), D.nthOf('選3'), D.nthOf('二手設備可以捐嗎')], [2, 2, 3, 0]);
// 2026-12-22 第三批：加條件的反問、問縣府自己的事、道謝加稱讚、自我介紹
{ const D2 = require('./dialogue.js');
  assert.deepEqual(['kind', 'cond'].map(k => D2.followType('理事會通過也不行嗎', '協會的錢可以借給會員嗎')[k]), ['slot', true]);
  for (const q of ['你們地址在哪', '你們幾點上班', '縣府在哪裡']) assert.equal(D2.followType(q, '立案證書不見了'), null, q);
  for (const q of ['謝謝，你好厲害', '小屏真棒', '你好聰明喔謝謝']) assert.equal(D2.actOf(q), 'thanks', q);
  for (const q of ['你好', '您好']) assert.equal(D2.actOf(q), 'greet', q);
  assert.ok(/年度報表/.test(D2.coreOf('我是會計，要做年度報表')) && !/是會計/.test(D2.coreOf('我是會計，要做年度報表'))); }
// 團體類型：民眾自己說「我們是合作社」才一直套用；只是前面某一題提到的，有專屬答案才套用
{ const st = src => ({ prev: null, last: null, group: '合作社', groupSrc: src }), H = title => ({ bank: [], dry: q => /合作社/.test(q) ? title : '當選了不想當：可以放棄', has: () => false });
  assert.equal(D.plan('我被選上理事可是我不想做', st('question'), H('')).type, 'pass');
  assert.equal(D.plan('我被選上理事可是我不想做', st('question'), H('當選了不想當：可以放棄')).type, 'pass');
  assert.equal(D.plan('理事任期幾年', st('question'), H('合作社理監事任期：最長三年')).type, 'group');
  assert.equal(D.plan('我被選上理事可是我不想做', st('self'), H('')).type, 'group'); }
// 自己的內容夠多、接上一題的答案卻完全沒講到：是另一件事，不硬接
{ const T = m => Object.entries(m), text = q => (/開收據/.test(q) ? '收了錢沒開收據：盡快向承辦確認補救方式' : /搬家/.test(q) ? '會址變更的公文和同意書怎麼寫' : /臨時提案/.test(q) ? '大會的臨時動議：能不能提要看章程' : ''), h = { bank: [], has: () => false, dry: q => text(q), dryText: q => text(q) };
  const after = (q, prev) => D.plan(q, { prev: { q: prev, title: text(prev), at: Date.now() }, group: '' }, h);
  assert.equal(after('有人冒名投票怎麼辦', '收了會費忘記開收據可以補開嗎').type, 'pass');
  assert.equal(after('投影設備一定要有嗎', '臨時提案可以嗎').type, 'pass');
  assert.equal(after('房東同意書要附嗎', '協會想搬家').type, 'follow');
  // 「要不要開大會」沒有算自己的字數，不能被當成另一件事；用詞不同但同一類的東西（桌椅＝財產）也算有講到
  const t2 = q => (/換會址/.test(q) ? '會址搬家要不要開會員大會：一般不用' : /剩餘財產|解散/.test(q) ? '協會解散後的剩餘財產：依章程或大會決議歸屬' : /欠會費/.test(q) ? '會員欠會費會被除名嗎：不會自動' : /開除會員/.test(q) ? '會員除名：三分之二以上同意' : ''), h2 = { bank: [], has: () => false, dry: t2, dryText: t2 };
  const af2 = (q, prev, title) => D.plan(q, { prev: { q: prev, title: title || t2(prev), at: Date.now() }, group: '' }, h2);
  let r = af2('要不要開大會', '協會要換會址', '變更協會登記會址'); assert.deepEqual([r.type, r.text], ['follow', '協會換會址要不要開大會']);
  assert.equal(af2('桌椅電腦怎麼處理', '協會要解散怎麼辦').type, 'follow');
  // 這句話自己就有直接的答案、接上一題得到的答案卻沒講到它，或兩邊答案相同：照原句回答
  const t3 = q => (/發起人/.test(q) ? '外縣市的人可以當發起人嗎：在屏東工作的可以' : /會費.*不要收/.test(q) ? '協會可以不收會費嗎：由會員大會決定' : ''), h3 = { bank: [], has: () => false, dry: t3, dryText: t3 };
  assert.equal(D.plan('會費可以不要收嗎', { prev: { q: '發起人外縣市的可以算嗎', title: t3('發起人'), at: Date.now() }, group: '' }, h3).type, 'pass');
  const t4 = q => (/會費.*不要收/.test(q) ? '協會可以不收會費嗎：由會員大會決定' : ''), h4 = { bank: [], has: () => false, dry: t4, dryText: t4 };
  assert.equal(D.plan('會費可以不要收嗎', { prev: { q: '發起人外縣市的可以算嗎', title: 'x', at: Date.now() }, group: '' }, h4).type, 'pass');
  const t5 = q => (/會議紀錄/.test(q) ? '會議紀錄必載三項：開會日期、出缺席、決議' : /格式/.test(q) ? '會議紀錄寫錯了怎麼辦' : ''), h5 = { bank: [], has: () => false, dry: t5, dryText: t5 };
  assert.equal(D.plan('要用什麼格式', { prev: { q: '會議紀錄要寫什麼', title: t5('會議紀錄'), at: Date.now() }, group: '' }, h5).type, 'follow');
  // 只講情況、沒有問句：當成在問怎麼辦；原句就有直接答案的、團體名稱、已經是問句的都不動
  const h6 = { bank: [], has: () => false, dry: q => (/收不到怎麼辦|不能到怎麼辦/.test(q) ? '有答案' : /證書不見/.test(q) ? '申請補發' : ''), dryText: () => '' }, none = { prev: null, group: '' };
  assert.equal(D.plan('會費收不到', none, h6).text, '會費收不到怎麼辦'); assert.equal(D.plan('會費收不到', none, h6).type, 'fixed'); assert.equal(D.plan('立案證書不見了', none, h6).type, 'pass');
  assert.equal(D.plan('會費收不到', { prev: { q: '理監事名單有換多久要報', title: '名單有異動', at: Date.now() }, group: '' }, h6).text, '會費收不到怎麼辦'); // 自己就說得清楚，不接上一題
  assert.notEqual(D.plan('他不肯交印章', { prev: { q: '理事長要辭職', title: 'x', at: Date.now() }, group: '' }, { bank: [], has: () => false, dry: q => (/印章/.test(q) ? '有答案' : ''), dryText: () => '' }).text, '他不肯交印章怎麼辦'); // 有「他」的要看上一題
  for (const q of ['屏東縣登山協會', '協會要改選', '想成立協會', '會費收不到可以停權嗎', '會員名冊']) assert.equal(D.plan(q, none, h6).type, 'pass', q);
  // 「他」：連前因一起問有專門的答案時，用那一則
  r = af2('可以開除他嗎', '有會員欠會費三年了', '會費怎麼訂'); assert.ok(/欠會費/.test(r.text) && /開除會員/.test(r.text), r.text);
  r = D.plan('可以換掉他嗎', { prev: { q: '我們理事長都不開會', title: '理事長一直不開會', at: Date.now() }, group: '' }, { bank: [], has: () => false, dry: q => (/不開會/.test(q) ? '理事長一直不開會' : /換掉理事長/.test(q) ? '罷免理事長' : ''), dryText: () => '' }); assert.equal(r.text, '可以換掉理事長嗎'); }
// 「小屏講的可以當依據嗎」問的是可不可信，不是要看法條；抱怨之後才講真正的問題，取後半句
assert.equal(D.actOf('可以當依據嗎'), ''); assert.equal(D.actOf('依據是什麼'), 'source');
assert.equal(D.correction('你剛剛講的我聽不懂，我只是想知道要不要重新立案'), '要不要重新立案'); assert.equal(D.correction('我只是想知道會費要繳多少'), '會費要繳多少'); assert.equal(D.correction('我想知道會費要繳多少'), '');
// 「要送哪幾張」問的是文件內容，不是送到哪裡
{ const st = q => ({ prev: { q, title: '年度終了後三個月內編造決算', at: Date.now() }, group: '' }), hh = { bank: [], has: () => false, dry: () => '', dryText: () => '' };
  const r1 = D.plan('要送哪幾張', st('財報什麼時候要送'), hh); assert.ok(!/會務文件/.test(r1.text || ''), r1.text); const r2 = D.plan('要送去哪裡', st('改選的資料什麼時候要送'), hh); assert.match(r2.text || '', /會務文件/); }
console.log('test-20261222-dialogue: ok');
