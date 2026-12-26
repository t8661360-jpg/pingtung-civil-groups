'use strict';
/* 2026-12-26：資料庫檢查補上的答案（gap-answers-3.js）。
   1. 每一則答案：該接的問法接得到，原本就有答案的問法不搶。
   2. 答案引用的條文都在 data/statutes.json.gz，而且原文真的有那句話。
   3. 換句話說（alias3）指到的標準問句，站內真的有答案。
   4. 接線：排在 backlog-answers.js 後面（接在 gapAnswer 最前面）；規則層自己有答案的問法，換句話說不搶。 */
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib'), vm = require('node:vm');
const { gap3, alias3 } = require('./gap-answers-3.js'), RF = require('./round-fixes.js'), GA = require('./gap-answers.js');
let n = 0; const ok = (v, m) => { assert.ok(v, m); n++; }, eq = (a, b, m) => { assert.equal(a, b, m); n++; };
const title = q => { const a = gap3(q); return a ? a.title : ''; };

/* ── 1. 法人登記的期限 ── */
for (const q of ['立案後多久內要辦法人登記', '立案之後多久要辦法人登記', '法人登記有期限嗎', '法人登記最晚什麼時候要辦', '立案很久了現在還可以辦法人登記嗎', '我們立案5年了都沒辦法人登記有關係嗎', '法人登記完成後要報縣府嗎', '法人登記證書要送縣府嗎', '法人登記辦好了要通知縣府嗎'])
  ok(/^法人登記沒有期限/.test(title(q)), `「${q}」要答法人登記沒有期限，實際：${title(q)}`);
{ const a = gap3('立案後多久內要辦法人登記'); ok(/不一定要辦/.test(a.summary) && /「得」/.test(a.summary) && /30日內/.test(a.summary) && /民法第30條/.test(a.summary) && /民法第31條/.test(a.summary), a.summary); eq(a.direct, true); eq(a.strict, true); }
for (const q of ['法人登記證書有期限嗎', '法人登記證書會過期嗎', '法人登記一定要辦嗎', '沒辦法人登記會怎樣', '法人登記怎麼辦', '法人登記要多少錢', '法人登記有什麼好處', '協會不用報縣府備查理監事名單吧，反正法人登記了', '換理事長要去法院辦變更登記嗎多久內', '合作社法人登記有期限嗎', '基金會法人登記多久內要辦'])
  eq(title(q), '', `「${q}」原本就有答案或不是協會的事，這裡不接`);

/* ── 2. 會議紀錄逾期會不會被罰 ── */
for (const q of ['會議紀錄逾期沒報會被罰嗎', '會議紀錄太晚送會怎樣', '大會紀錄超過30天沒送會被處分嗎', '大會紀錄忘記報縣府會有事嗎', '會議紀錄沒報縣府決議還有效嗎'])
  ok(/^會議紀錄逾期沒報/.test(title(q)), `「${q}」實際：${title(q)}`);
{ const a = gap3('會議紀錄逾期沒報會被罰嗎'); ok(/沒有針對逾期報送會議紀錄訂罰鍰/.test(a.summary) && /第60條/.test(a.summary) && /第58條/.test(a.summary) && /不敢替縣府說/.test(a.summary) && /08-7320415/.test(a.summary), a.summary); ok(!/罰鍰\d|罰\d+元|萬元/.test(a.summary), '不能自己編罰多少錢'); }
for (const q of ['會議紀錄沒有寫會被罰嗎', '理事會紀錄沒報會被罰嗎', '理事長不肯蓋章報大會紀錄怎麼辦', '合作社會議紀錄逾期會被罰嗎', '會議紀錄造假會被罰嗎', '大會紀錄要保存多久'])
  eq(title(q), '', `「${q}」不是這一則`);

/* ── 3. 政治獻金（收的方向） ── */
for (const q of ['協會可以接受政治獻金嗎', '協會可以收政治獻金嗎', '協會收到政治獻金怎麼辦', '社區發展協會能不能收受政治獻金'])
  ok(/^協會不能收「政治獻金」/.test(title(q)), `「${q}」實際：${title(q)}`);
{ const a = gap3('協會可以接受政治獻金嗎'); ok(/以政黨、政治團體及擬參選人為限/.test(a.summary) && /第5條/.test(a.summary) && /正式收據/.test(a.summary), a.summary); }
for (const q of ['協會可以捐政治獻金給候選人嗎', '協會可以捐政治獻金嗎', '政黨可以收政治獻金嗎', '候選人可以收政治獻金嗎', '捐政治獻金可以抵稅嗎'])
  eq(title(q), '', `「${q}」是另一件事（捐的方向、政黨自己），這裡不接`);

/* ── 4. 在群組、網站公布會員名單 ── */
for (const q of ['協會的LINE群組可以公布會員名單嗎', '可以把會員電話貼在群組嗎', '會員名冊可以放在協會網站嗎', '會員通訊錄可以PO在臉書嗎'])
  ok(/^在群組或網路上公布會員名單/.test(title(q)), `「${q}」實際：${title(q)}`);
{ const a = gap3('協會的LINE群組可以公布會員名單嗎'); ok(/個人資料保護法第20條第1項/.test(a.summary) && /提供會員閱覽/.test(a.summary) && /本人同意/.test(a.summary), a.summary); }
for (const q of ['會員名冊可以給其他會員看嗎', '會員名冊可以給外人看嗎', '協會可以建LINE群組嗎', '理事會可以用LINE群組開會嗎'])
  eq(title(q), '', `「${q}」不是這一則`);

/* ── 4b. 開票 ── */
for (const q of ['開票要公開嗎', '開票一定要當場開嗎', '選票可以帶回去隔天再開票嗎', '誰負責開票', '開票什麼時候開'])
  ok(/^開票要在投票截止後當場開/.test(title(q)), `「${q}」實際：${title(q)}`);
{ const a = gap3('開票要公開嗎'); ok(/應即當場開票/.test(a.summary) && /第25條第1項/.test(a.summary) && /15日內/.test(a.summary) && /第26條/.test(a.summary), a.summary); }
for (const q of ['辦理公開徵信要公開捐款人嗎', '通訊選舉怎麼開票', '合作社開票要公開嗎', '選票要保存多久', '電子投票怎麼開票', '改選開票怎麼開？', '開票的流程是什麼'])
  eq(title(q), '', `「${q}」不是這一則`);

/* ── 5. 換句話說：指到的標準問句站內要有答案 ── */
const CANON = { 大會紀錄逾期沒報怎麼辦: /大會紀錄超過30天才報縣府怎麼辦/, 聘員工要誰同意: /聘員工、總幹事要誰同意/, 會員資料可以給保險公司嗎: /會員資料不能隨便拿去做別的用途/ };
for (const [c, re] of Object.entries(CANON)) { const a = GA.gap(c) || RF.verifiedRoundAnswer(RF.normalizeQuestion(c), {}); ok(a && re.test(a.title), `標準問句「${c}」的答案不見了：${a && a.title}`); }
eq(alias3('會議紀錄超過30天還沒送怎麼辦'), '大會紀錄逾期沒報怎麼辦'); eq(alias3('紀錄忘記送了現在補送可以嗎'), '大會紀錄逾期沒報怎麼辦');
eq(alias3('協會聘用人員要經過誰同意'), '聘員工要誰同意'); eq(alias3('請工作人員要開理事會嗎'), '聘員工要誰同意'); eq(alias3('理事長可以自己決定請幹事嗎'), '聘員工要誰同意');
eq(alias3('協會可以把會員電話給廠商嗎'), '會員資料可以給保險公司嗎'); eq(alias3('會員的個資可以提供給保險業務嗎'), '會員資料可以給保險公司嗎');
for (const q of ['會員名冊可以給外人看嗎', '會員名冊可以給別人嗎', '會員名單可以給候選人嗎', '協會請一個兼職人員要保勞保嗎', '解聘總幹事要經過誰', '理事會紀錄沒送怎麼辦', '合作社聘用人員要經過誰同意', '大會紀錄逾期沒報怎麼辦', '短'])
  eq(alias3(q), '', `「${q}」不用換句話說`);
for (const q of [null, '', '   ', '一二三', 'x'.repeat(200)]) { eq(gap3(q), null); eq(alias3(q), ''); }

/* ── 6. 引用的條文：原文庫裡有，而且真的有那句話 ── */
{
  const S = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(__dirname, 'data/statutes.json.gz')))).laws;
  const art = (p, k) => { const a = S[p] && S[p].articles[k]; return a ? (typeof a === 'string' ? a : a.text || '').replace(/\s/g, '') : ''; };
  for (const [p, k, s] of [['D0050091', 11, '得依法向該管地方法院辦理法人登記'], ['D0050091', 11, '三十日內'], ['B0000001', 30, '不得成立'], ['B0000001', 31, '對抗第三人'], ['D0020094', 12, '閉會後三十日內報請主管機關備查'], ['D0020094', 12, '自行留存'],
    ['D0050091', 60, '限期解散而屆期不解散'], ['D0050091', 58, '警告'], ['D0050091', 58, '限期令其改善'], ['D0020049', 2, '無償提供'], ['D0020049', 5, '以政黨、政治團體及擬參選人為限'], ['D0050097', 16, '隨收隨存'], ['D0050097', 17, '正式收據'], ['D0050097', 20, '定期公告'],
    ['I0050021', 20, '特定目的必要範圍內'], ['I0050021', 20, '經當事人同意'], ['D0020094', 10, '提供會員閱覽'],
    ['D0050093', 25, '應即當場開票'], ['D0050093', 25, '十五日內'], ['D0050093', 8, '監票、發票、唱票及記票'], ['D0050093', 10, '會議主席會同全體監票員認定'], ['D0050093', 26, '任期屆滿改選完畢後'], ['D0050093', 23, '通訊選舉']]) ok(art(p, k).includes(s), `${S[p] ? S[p].name : p} 第${k}條 原文裡找不到「${s}」`);
  /* 人民團體法的罰則只有第60～63條，裡面沒有「會議紀錄」 */
  for (const k of [60, 61, 62, 63]) ok(art('D0050091', k) && !/紀錄|備查/.test(art('D0050091', k)), `人民團體法第${k}條不是在罰會議紀錄`);
  const NAME = { 人民團體法: 'D0050091', 人民團體會務輔導辦法: 'D0020094', 人民團體選舉罷免辦法: 'D0050093', 社會團體財務處理辦法: 'D0050097', 民法: 'B0000001', 政治獻金法: 'D0020049', 個人資料保護法: 'I0050021' };
  for (const q of ['立案後多久內要辦法人登記', '會議紀錄逾期沒報會被罰嗎', '協會可以接受政治獻金嗎', '協會的LINE群組可以公布會員名單嗎', '開票要公開嗎']) for (const st of gap3(q).statutes) { const m = /^(.+?)第(\d+)條/.exec(st.title); if (!m) { ok(/函/.test(st.title), st.title); continue; } ok(NAME[m[1]] && art(NAME[m[1]], m[2]), `${st.title} 不在原文庫`); }
}

/* ── 7. 接線：模擬網頁裡的包法。規則層自己有答案的問法，換句話說不搶；原本的缺口層有答案的，照原本的 ── */
{
  const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8'), at = f => html.indexOf('<script src="' + f + '?v=');
  ok(at('gap-answers-3.js') > at('backlog-answers.js') && at('backlog-answers.js') > 0, 'gap-answers-3.js 要排在 backlog-answers.js 後面');
  ok(at('gap-answers-3.js') > at('round-fixes.js') && at('gap-answers-3.js') < at('case-reason.js'), '要在規則層後面、案情推理前面');
  const calls = [], root = { MultiAskCore: null, verifiedRoundAnswer: (q) => RF.verifiedRoundAnswer(q, {}), normalizeQuestion: RF.normalizeQuestion, gapAnswer: q => { calls.push(q); return q === '舊的缺口題' ? { title: '舊答案' } : GA.gap(q); } };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, 'gap-answers-3.js'), 'utf8'), { window: root, globalThis: root });
  ok(typeof root.gapAnswer === 'function' && root.GapAnswers3, '網頁裡要接上 gapAnswer');
  eq(root.gapAnswer('舊的缺口題').title, '舊答案', '原本的缺口層有答案的，照原本的');
  ok(/^法人登記沒有期限/.test(root.gapAnswer('立案後多久內要辦法人登記').title), '新的答案排最前面');
  ok(/聘員工、總幹事要誰同意/.test(root.gapAnswer('協會聘用人員要經過誰同意').title), '原本接不到的問法，接到既有的答案');
  ok(root.__looseAlias && root.__looseAlias.has('協會聘用人員要經過誰同意'), '用句型接到的說法要記下來，答案照樣請 Claude 核對');
  eq(root.gapAnswer('聘員工要誰同意'), null, '規則層自己就有答案的問法：這一層不搶，交給後面的規則層');
  eq(root.gapAnswer('會員名冊可以給外人看嗎'), null, '這一題原本就有專門的答案');
  eq(root.gapAnswer('今天天氣如何'), null);
}
console.log('test-20261226-gap3 ok：' + n + ' 項');
