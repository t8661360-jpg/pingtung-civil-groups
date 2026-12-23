'use strict';
/* 合作社、公會的補充答案（coop-guild.js）：每種問法得到對的那一則；引用的條文真的寫著答案說的規定；相近但不同的題目不能被接走 */
const assert = require('node:assert/strict'), fs = require('fs'), zlib = require('zlib');
const K = require('./coop-guild.js');
const laws = JSON.parse(zlib.gunzipSync(fs.readFileSync(__dirname + '/data/statutes.json.gz'))).laws;
const law = n => Object.values(laws).find(x => x.name === n), art = t => { const m = t.match(/^(.+?)第(\d+)條(?:之(\d+))?$/), v = m && law(m[1]); return v && v.articles[m[2] + (m[3] ? '-' + m[3] : '')]; };
const f = q => { const a = K.coopGuildAnswer(q, null, null); return a ? a.questionState.focus : null; };
const POS = {
  'coop-meeting-chair': ['合作社大會主席一定要理事主席嗎', '合作社社員大會的主席可以投票嗎', '社員大會主席是誰'],
  'coop-raise-hands': ['合作社大會可以鼓掌通過嗎', '合作社選理事可以用舉手的嗎'],
  'coop-relative-staff': ['合作社出納可以是理事主席的親戚嗎', '合作社理事的太太可以當會計嗎'],
  'coop-relatives': ['合作社夫妻可以同時當理事嗎', '合作社兄弟可以一個當理事一個當監事嗎'],
  'coop-standing-director': ['合作社常務理事跟理事差在哪', '合作社一定要有常務理事嗎'],
  'coop-chair-refuse': ['合作社理事主席不肯召集大會怎麼辦', '合作社主席都不開社員大會怎麼辦'],
  'coop-rotate': ['合作社理事主席大家輪流當可以嗎'],
  'coop-trip': ['合作社理事主席出國的機票可以報帳嗎', '合作社理事去外縣市參觀的費用可以報嗎'],
  'coop-handover': ['合作社前任理事主席不交印章怎麼辦', '合作社舊理事主席不肯交印信怎麼辦'],
  'coop-absent': ['合作社理事沒來開會可以罰款嗎', '合作社理事都不來開會怎麼辦'],
  'coop-no-candidate': ['合作社理事沒有人要選怎麼辦', '合作社沒人要當監事'],
  'coop-suspended': ['合作社理事被停權了還能當理事嗎'],
  'coop-director-moved': ['合作社理事後來搬去高雄了他的理事還算數嗎', '合作社退休可以繼續當理事嗎'],
  'coop-member-card': ['合作社社員證要發嗎'],
  'coop-address-mismatch': ['合作社社址跟登記的不一樣會怎樣'],
  'coop-address': ['合作社社址可以用里辦公處嗎', '合作社社址可以設在教會嗎'],
  'coop-fine': ['合作社章程可以加入罰款規定嗎'],
  'coop-charter-breach': ['合作社章程有寫的規定可以不照做嗎'],
  'coop-charter-silent': ['合作社章程沒寫的事可以做嗎'],
  'coop-charter-change': ['合作社章程可以刪除條文嗎', '合作社章程可以增加社員類別嗎', '合作社忘記在章程寫經費怎麼辦', '合作社章程改錯了可以撤回嗎'],
  'coop-missed-notice': ['合作社通知漏了一個人會議算數嗎'],
  'guild-age': ['公會入會年齡有限制嗎'],
  'guild-join': ['公會入會要不要理事長簽名同意', '公會會員入會需要幾個人介紹', '公會什麼時候才算正式會員'],
  'guild-card': ['公會沒帶會員證可以開會嗎'],
  'guild-agenda': ['公會開會的議程要事先給會員嗎'],
  'guild-assembly-chair': ['公會監事可以擔任會員大會主席或監票員嗎', '公會會員大會的主席是誰'],
  'guild-roster-file': ['公會會員名冊可以用電子檔嗎'],
  'guild-roster-share': ['公會會員名冊可以給外人看嗎'],
  'guild-resolution': ['公會會員對大會決議不滿可以告嗎'],
  'guild-breach': ['公會沒照章程做會怎樣', '公會沒編預算會怎樣'],
  'guild-director-count': ['公會理事可以選二十個人嗎', '公會理事最多幾個人'],
  'guild-chair-refuse': ['公會理事長不想開會怎麼辦'],
  'guild-fee-change': ['公會想要調整會費 需要什麼程序', '公會會費可以調漲嗎', '公會要降低常年會費要怎麼做'],
  'guild-charter': ['公會章程可以加新的業務項目嗎', '公會章程備查要附什麼資料'],
  'guild-vice-chair': ['公會副理事長是做什麼的'],
  'guild-indicted': ['公會理事長被起訴，就一定不能再當理事長嗎？'],
  'guild-no-chair': ['公會攏無人欲做理事長欲按怎', '公會沒人要當理事長怎麼辦'],
  'guild-loan': ['公會的錢可以借給會員嗎', '公會可以借錢給理事嗎'],
  'guild-remove-director': ['公會要怎麼開除理事', '公會可以把理事換掉嗎', '同業公會怎麼罷免監事'],
  'guild-service-fee': ['公會可以收會員的服務費嗎', '公會幫會員代辦可以收代辦費嗎'],
  'which-guild-trade': ['我是做水電的要加入哪個公會', '做美髮的要參加哪個公會'],
  'guild-expel': ['公會除名之後怎麼重新入會', '公會可以除名會員嗎'],
};
{ const bad = []; for (const [k, qs] of Object.entries(POS)) for (const q of qs) if (f(q) !== k) bad.push(q + ' 要 ' + k + ' 得到 ' + f(q)); assert.deepEqual(bad, []); }
/* 不是合作社、公會的，或另有專門法律的，不接 */
const NEG = []; for (const q of ['夫妻可以同時當理事嗎', '協會理事沒來開會可以罰款嗎', '信用合作社的理事主席可以輪流當嗎', '醫師公會入會年齡有限制嗎', '工會會員證不見了怎麼辦', '協會跟公會的章程差在哪', '合作社跟公會差在哪', '公會理事一直缺席可以換掉嗎', '公會理事長可以罷免嗎', '合作社理事可以連任嗎', '合作社社員大會要多少人出席', '合作社章程要記載什麼', '合作社理事會怎麼開', '公會任期幾年', '公會會員大會要通知幾天', '公會可以賺錢嗎', '公會理事任期幾年', '合作社監事可以查帳嗎', '合作社修改章程要怎麼辦', '合作社社址要怎麼登記', '屏東縣的商業同業公會，會員代表50人，章程想訂理事23席可以嗎']) if (f(q)) NEG.push(q + ' → ' + f(q)); assert.deepEqual(NEG, []);
/* 原本的規則已經有直接答案的，用原本的 */
assert.equal(K.coopGuildAnswer('合作社大會可以鼓掌通過嗎', () => true), null); assert.equal(K.coopGuildAnswer('公會的錢可以借給會員嗎', () => true).questionState.focus, 'guild-loan'); // 「借」不能用「分給會員」的答案
/* 轉接到題庫的說法 */
const bank = new Set(JSON.parse(fs.readFileSync(__dirname + '/data/keyword-questions.json', 'utf8')).questions), kb = new Set(JSON.parse(fs.readFileSync(__dirname + '/data/knowledge.json', 'utf8')).rows.map(r => r.title));
for (const [q, re] of [['合作社不想繼續當社員要怎樣', /退社/], ['合作社理事主席任期屆滿沒改選怎麼辦', /任期可以延長/], ['合作社的理事任期滿了還沒選出新的', /任期可以延長/], ['合作社解散了社員要負責還債嗎', /多少責任/], ['合作社不能參加大會可以請朋友幫忙投票嗎', /代理/], ['合作社人頭社員怎麼處理', /社籍/], ['合作社可以直接報名當社員嗎', /入社/], ['合作社理事主席一任是幾年', /任期/], ['合作社理事選舉怎麼算當選', /過半/], ['合作社社員可以查看名冊嗎', /名冊/], ['合作社社員可以質疑理事主席嗎', /不滿意/], ['合作社紀錄是誰負責寫', /會議紀錄/], ['合作社章程能不能不寫完整地址', /章程至少/], ['合作社預算書要附什麼', /收支預算/], ['我們是合作社，今年沒有賺錢還要開大會嗎', /要開社員大會/], ['合作社新來的社員什麼時候可以投票', /新入社/], ['公會今年經費不足，大會可以延到明年嗎', /可以不開/], ['公會會員不想當了怎麼退', /退會/], ['公會會員違反章程可以怎麼處理', /處罰會員/], ['公會預算編錯了可以改嗎', /公會預算/]]) {
  const a = K.coopGuildAlias(q); assert.match(a, re, q); assert.ok(bank.has(a) || kb.has(a), '題庫裡沒有這一題：' + a);
}
for (const [, q] of K.COMMON) assert.ok(bank.has(q) || kb.has(q), '題庫裡沒有這一題：' + q);
for (const q of ['自由職業團體像建築師公會，理事長也是兩年一任嗎', '合作社社員大會多久開一次', '公會會員退會前欠的會費還要繳嗎', '協會會員不想當了']) assert.equal(K.coopGuildAlias(q), '', q);
/* 條文：每一條都在法規資料裡，內文提到的條號都有列在依據 */
const NAMES = '工商團體財務處理辦法|合作社法施行細則|合作社法|合作社選舉罷免辦法|合作社財務報表及經費處理準則|合作社組織編制及人事管理準則|商業團體法施行細則|商業團體法|工業團體法施行細則|工業團體法|人民團體法|人民團體會務輔導辦法|人民團體選舉罷免辦法|民法|個人資料保護法';
let n = 0;
for (const [k, qs] of Object.entries(POS)) for (const q of qs) {
  const a = K.coopGuildAnswer(q, null, null); assert.ok(a.title.length >= 10 && a.summary.length >= 60, k); assert.ok(!/undefined|NaN/.test(a.title + a.summary), k);
  for (const s of a.statutes) { assert.ok(art(s.title), k + ' 缺條文 ' + s.title); n++; }
  for (const m of a.summary.matchAll(new RegExp('(' + NAMES + ')第(\\d+)條', 'g'))) assert.ok(a.statutes.some(s => s.title === m[1] + '第' + m[2] + '條'), k + ' 內文引用沒列在依據：' + m[0]);
}
/* 關鍵的數字和「法律沒有寫」都對過原文 */
for (const [t, re] of [['合作社法第42條', /全體社員過半數之決議，解除其職權/], ['合作社法第47條', /四分之一以上/], ['合作社法第47條', /十日內/], ['合作社法施行細則第13條', /十五日內召開會議完畢/], ['合作社法施行細則第12條', /以理事會主席為主席/], ['合作社選舉罷免辦法第3條', /投票方式/], ['合作社選舉罷免辦法第6條', /超過出席人數半數/], ['合作社選舉罷免辦法第23條', /社員證或身分證明文件/], ['合作社法第55條', /四分之三以上之出席/], ['合作社法第28條', /四分之三以上之議決/], ['合作社財務報表及經費處理準則第14條', /與業務相關並編列預算/], ['商業團體法施行細則第8條', /理事會審查通過/], ['商業團體法施行細則第13條', /十五日前/], ['商業團體法施行細則第23條', /附送會議議程/], ['商業團體法施行細則第26條', /以理事長為主席/], ['商業團體法施行細則第28條', /超過二個會次/], ['商業團體法第20條', /不得逾二十一人/], ['商業團體法第27條', /五分之一/], ['商業團體法第29條', /三分之二以上之出席/], ['商業團體法第67條', /撤銷其決議/], ['工業團體法施行細則第18條', /三人之倍數及奇數/], ['民法第56條', /三個月內請求法院撤銷/], ['工商團體財務處理辦法第25條', /不得存放於其他公私企業或個人/]]) assert.match(art(t), re, t);
const all = x => Object.values(law(x).articles).join('');
for (const x of ['合作社法', '合作社法施行細則', '合作社選舉罷免辦法', '合作社組織編制及人事管理準則']) { assert.ok(!/常務理事/.test(all(x)), x); assert.ok(!/停權|罰款/.test(all(x)), x); assert.ok(!/配偶|親等|血親/.test(all(x)), x); }
for (const x of ['商業團體法', '工業團體法', '商業團體法施行細則', '工業團體法施行細則']) { assert.ok(!/除名/.test(all(x)), x); assert.ok(!/副理事長/.test(all(x)), x); }
console.log('coop-guild:', Object.keys(POS).length, 'answers,', n, 'citations checked against the statutes');
