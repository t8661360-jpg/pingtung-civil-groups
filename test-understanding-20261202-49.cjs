/* 理解把關 2026-12-02 第49輪：
   1.「會費沒繳好幾年了，還算是會員嗎」被「繳好幾年」誤判成預繳會費 → 預繳規則遇沒繳、欠繳讓出
   2.「改選完新理事長還沒報，現在補報會不會被罰」答成理事長換人流程（chair-candid-questions 搶答）、
     「改選後超過期限才報會怎樣」被改寫成「任期屆滿沒改選」→ 交給「改選後30日內報縣府；逾期沒有罰鍰條文」
   3.「理監事選舉要三分之二同意嗎」答成理事會決議門檻、「理事選舉怎麼算當選」答成任期起算 → 當選依得票多寡
   4.「章程修改要三分之二，那選舉也要三分之二嗎」只答修改章程 → 前半是背景，改問後半
   5. 台語「會費三冬無納，猶算會員無」答成會費怎麼收 → 沒繳會費還算不算會員 */
const r=require('./round-fixes.js');
const cc=require('./chair-candid-questions.js');
const cp=require('child_process');
let bad=0;
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};

try{cp.execFileSync(process.execPath,['--check','answer-guard.js'],{stdio:'pipe'});cp.execFileSync(process.execPath,['--check','chair-candid-questions.js'],{stdio:'pipe'})}catch(e){fail('語法','answer-guard.js 或 chair-candid-questions.js 語法錯誤')}

/* 1 欠繳好幾年 ≠ 預繳 */
for(const q of ['會費沒繳好幾年了 還算是會員嗎','會費欠了好幾年 還是會員嗎','有會員好幾年沒交會費，他還是會員嗎','會費沒繳三年了還算會員嗎'])titleHas(q,'不會自動|喪失');
for(const q of ['會費一次繳好幾年可以嗎','會費可以先繳三年嗎'])titleHas(q,'會費可以一次繳好幾年嗎');   // 對照

/* 2 改選後逾期才報 */
for(const q of ['我們上個月改選，新理事長都還沒報，現在補報會不會被罰','改選後超過期限才報會怎樣','改選完兩個月了才要報縣府會不會被處罰','上次改選忘了報，現在補報會怎樣','理監事改選後還沒報縣府，晚報會被罰嗎'])titleHas(q,'逾期沒有罰鍰條文');
for(const q of ['我們上個月改選，新理事長都還沒報，現在補報會不會被罰','理監事改選完，新任理事長要多久內報縣府，逾期會被罰嗎'])if(cc.route(q))fail(q,'chair-candid-questions 應讓出');
titleHas('改選後多久要報縣府','30 日內');   // 對照
titleHas('逾期沒改選會被處罰嗎','沒改選或沒報決算');   // 對照
titleHas('合作社改選完沒報會被罰嗎','合作社法的罰則');   // 對照
if(!cc.route('理事長任期到了要換人怎麼選'))fail('理事長任期到了要換人怎麼選','對照：仍應由理事長換人流程回答');

/* 3 選舉當選門檻 */
for(const q of ['理監事選舉要三分之二同意嗎','選理事要三分之二嗎','理事選舉怎麼算當選','選監事要三分之二的票才算當選嗎','理監事選舉怎樣才算當選'])titleHas(q,'當選名次依得票多少排序');
titleHas('修改章程要三分之二嗎','修改章程');   // 對照
titleHas('理事會決議要三分之二嗎','理事會、監事會');   // 對照
titleHas('罷免理事要三分之二嗎','罷免');   // 對照

/* 4 背景＋問題 */
for(const q of ['會員大會表決章程修改要三分之二，那選舉也要三分之二嗎','解散要三分之二同意，那改選也要三分之二嗎','罷免要三分之二，選理事也需要三分之二嗎','議案表決要過半，那選舉也要過半嗎'])titleHas(q,'當選名次依得票多少排序');

/* 5 台語 */
for(const q of ['阮會費三冬無納 猶算會員無','會費兩冬無繳，閣算會員無'])titleHas(q,'還算不算會員|喪失');

/* 6 chair-candid-questions 的「理事長要換人，先分任期是不是到期」不再搶走已有具體答案的題目 */
globalThis.verifiedRoundAnswer=r.verifiedRoundAnswer;globalThis.normalizeQuestion=r.normalizeQuestion;
for(const q of ['想把理事長換掉怎麼辦','新任理事長要換印章嗎','理事長換人總幹事要跟著換嗎','理事長換人稅籍要改嗎','法人登記後理事長換人要去法院辦變更嗎','理事長改選要先準備什麼','會員對理事長不滿想換人','新理事長的公章要換嗎','我們上個月剛選完理事長，結果他說不想做了，要重選還是由副理事長接'])if(cc.route(q))fail(q,'chair-candid-questions 應讓給具體答案');
for(const q of ['理事長任期到了要怎麼改選','理事長要換人怎麼辦','理事長要換人要怎麼做','理事長任期到了要換人怎麼選','理事長咧欲換人，愛去縣府辦啥物；理事長流程確認:term'])if(!cc.route(q))fail(q,'對照：單純問理事長換人流程，仍由 chair-candid-questions 先分屆期或出缺');

if(bad){throw new Error('test-understanding-20261202-49 失敗 '+bad+' 題')}
console.log('test-understanding-20261202-49 全部通過');
