/* 理解把關 2026-12-01 第25輪：
   1. 理事辭職問「要寫什麼／要寫辭職書嗎／要跟誰講」也是問辭職手續（原本被答成「理事、監事出缺：先由候補遞補」）
   2. 「當選理事長之後印章要換嗎／新理事長上任印鑑章要去哪裡變更」＝改選後要不要換圖記（原本被答成圖記遺失、損壞要換新）
   3. 「開理事會人沒到齊可以用line表決嗎」重點是能不能用 LINE、通訊、書面表決；「用賴」＝用 LINE
   4. 「協會成立要幾個人（發起才夠）」＝成立協會要幾個發起人
   5. 「會員大會的主席一定要理事長當嗎／可以請別人當嗎」＝會員大會的主席由誰擔任
   6. 「存摺被前任拿走可以去銀行掛失嗎」（沒寫理事長）也走「前任不交存摺、掛失依銀行規定」
   7. guard33：問掛失而答案沒談掛失 → 選單；問好處、優點而答案沒談 → 選單（一句兩問時保留答案並說明好處那部分沒有把握） */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[{title:'怎麼成立社會團體'},{title:'協會怎麼開銀行帳戶'},{title:'會員大會怎麼開'}]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g33=win.__understandingGuard33;
if(typeof g33!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard33');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+(a&&a.title)+'」')};
const normIs=(q,want)=>{if(N(q)!==want)fail(q,'正規化應為「'+want+'」，實際「'+N(q)+'」')};

/* 1 理事辭職要寫什麼 */
for(const q of ['理事想辭職要寫什麼','理事辭職要寫辭職書嗎','理事請辭要附什麼','理事辭職要跟誰講','理事想辭職要怎麼辦','理事要辭職要交什麼','理事辭職要寫辭呈嗎'])titleHas(q,'^理事、監事辭職：書面提出');
titleHas('理事辭職後誰遞補','出缺');titleHas('理事出缺要補選嗎','補選');
titleNot('理事全體總辭怎麼辦','^理事、監事辭職：書面提出，經理事會（監事會）');
titleNot('合作社理事辭職要寫什麼','^理事、監事辭職：書面提出，經理事會（監事會）');

/* 2 當選後印章要不要換 */
for(const q of ['當選理事長之後，印鑑要去哪裡換','當選理事長之後印章要換嗎','新理事長上任印鑑章要去哪裡變更','新會長上任印章要重刻嗎','理事長就任後圖記要更換嗎','理事長當選後圖記要換新的嗎','理事長換人印鑑要換嗎','理事長改選後圖記要換嗎'])titleHas(q,'改選後新任理事長要不要換圖記');
for(const q of ['協會印章不見了怎麼辦','圖記壞掉了要換新','圖記遺失怎麼辦'])titleHas(q,'圖記遺失、損壞或要換新');
titleNot('當選理事長後銀行印鑑要變更嗎','要不要換圖記');
titleNot('理事長換人銀行印鑑要改嗎','要不要換圖記');

/* 3 人沒到齊＋用 LINE／通訊／書面表決 */
for(const q of ['開理事會人沒到齊可以用line表決嗎','開理事會人沒到齊可以用LINE表決嗎','開會人沒到齊可以用賴投票嗎','理事會人數不夠可以用line群組表決嗎','會員大會人不夠可以用通訊投票嗎','理事會人到不齊，能不能改用書面表決','監事會出席不足可以用通訊表決嗎','理事會可以用line表決嗎'])
 titleHas(q,'^會議表決：可以視訊開會');
normIs('開會人沒到齊可以用賴投票嗎','開會可以用LINE投票嗎');
for(const q of ['開會人數不夠怎麼辦','理事會人數不足可以開嗎','理事會人沒到齊可以開會嗎'])titleHas(q,'出席人數沒有過半數就不能開會');
titleHas('會員大會人數不夠怎麼辦','人數不夠|出席人數');
for(const q of ['理事長一直賴著不走怎麼辦','會員賴帳不繳會費'])if(/LINE/.test(N(q)))fail(q,'「賴」不該被改成 LINE：'+N(q));

/* 4 成立要幾個人 */
for(const q of ['協會成立要幾個人發起才夠','協會成立要幾個人','社團成立要幾個人才夠','協會成立需要多少人','我們協會成立至少要幾位才行','人民團體成立需要幾人'])normIs(q,'成立協會要幾個發起人');
for(const q of ['社區發展協會成立要幾個人發起','合作社成立要幾個人','公會成立要幾個人','協會成立要幾個理事','協會成立要多少錢','協會成立要幾天'])if(N(q)==='成立協會要幾個發起人')fail(q,'不該被改寫成問發起人');
titleHas('社區發展協會成立要幾個人發起','社區發展協會要30位');
titleHas('合作社成立要幾個人','合作社至少要7人');

/* 5 大會主席 */
for(const q of ['會員大會的主席一定要理事長當嗎','大會主席一定要理事長嗎','會員大會主席可以請別人當嗎','會員大會主席必須是理事長嗎','大會主席是不是要理事長擔任','會員大會主席可以找別人當嗎','大會主席只能理事長嗎'])normIs(q,'會員大會的主席由誰擔任');
for(const q of ['合作社社員大會主席一定要理事主席嗎','成立大會的主席一定要理事長嗎','理事會主席一定要理事長嗎','會員大會的主席可以投票嗎','會員大會主席是誰','理事長一定要是理事嗎','會員大會一定要理事長召集嗎'])if(N(q)==='會員大會的主席由誰擔任'&&q!=='會員大會的主席由誰擔任')fail(q,'不該被改寫成問大會主席');
titleHas('會員大會的主席可以投票嗎','主席可以投票嗎');

/* 6 前任拿走存摺＋掛失 */
for(const q of ['存摺被前任拿走可以去銀行掛失嗎','前任不交存摺可以掛失嗎','前任理事長不交存摺可以掛失嗎','舊理事長不交存摺新理事長可以去掛失嗎','上一任把存摺帶走不還，可以掛失嗎','卸任的不交存摺可以直接掛失嗎'])titleHas(q,'^前任理事長不交存摺、印信');
for(const q of ['我是新任總幹事，前任帶走存摺，我可以直接去銀行掛失嗎','前任會計把存摺帶走可以掛失嗎'])titleNot(q,'^前任理事長不交存摺、印信');

/* 7 guard33 */
const isMenu=x=>x&&/您是不是要問|難倒小屏/.test(x.title);
const kbBank={title:'協會怎麼開銀行帳戶',category:'業務辦理',summary:'先向國稅局申請統一編號，再帶立案證書、圖記到銀行開戶。',steps:['申請統編','準備文件','到銀行開戶']};
const staff={direct:true,title:'出納、總幹事或財務人員換人：提用存款要三方蓋章，銀行簽章要跟著確認',category:'人民團體財務',summary:'提用存款時，要由團體負責人、總幹事和財務人員共同蓋章。銀行那邊的存款印鑑要不要變更，請向開戶的分行確認。'};
const lost={direct:true,title:'前任理事長不交存摺、印信：先依移交規定處理；存摺、印鑑掛失或變更要依銀行規定',category:'人民團體會務說明',summary:'存摺、銀行印鑑的掛失或變更，是銀行的作業。'};
for(const q of ['存摺掛失要帶什麼','協會存摺掛失怎麼辦','提款卡不見了要去銀行掛失嗎','存摺掛失要報縣府嗎','理事長把存摺弄丟了可以掛失嗎'])if(!isMenu(g33(q,kbBank)))fail(q,'答案沒談掛失，應出選單');
if(!isMenu(g33('我是新任總幹事，前任帶走存摺，我可以直接去銀行掛失嗎',staff)))fail('新任總幹事…掛失','答案沒談掛失，應出選單');
if(g33('前任理事長不交存摺可以掛失嗎',lost))fail('前任理事長不交存摺可以掛失嗎','答案有談掛失，不該擋');
if(g33('協會怎麼開戶',kbBank))fail('協會怎麼開戶','沒問掛失，不該擋');
if(g33('會員遺失會員證可以掛失嗎',kbBank))fail('會員遺失會員證可以掛失嗎','不是問存摺、銀行，不在這條把關範圍');
const corp={title:'協會可以登記為社團法人：先經縣府核准立案，再向法院聲請登記',category:'一般協會法人登記',summary:'可以。協會先經主管機關核准立案，再向地方法院登記處聲請社團法人登記。'};
const found={title:'怎麼成立社會團體',category:'業務辦理',summary:'先找發起人，再向縣府申請許可。',steps:['發起','申請','籌備']};
const rights={direct:true,title:'會員的權利和義務：法律明定有四項權利，義務由章程訂',category:'人民團體會務說明',summary:'會員有發言權、提案權、表決權、選舉權。'};
for(const q of ['辦法人登記有什麼好處','法人登記的好處是什麼','協會辦法人登記有什麼優點','法人登記有什麼缺點','法人登記有什麼用','辦法人登記的好處有哪些'])if(!isMenu(g33(q,corp)))fail(q,'答案沒談好處，應出選單');
for(const q of ['成立協會有什麼好處','立案有什麼好處','成立協會有什麼優點'])if(!isMenu(g33(q,found)))fail(q,'答案沒談好處，應出選單');
{const g=g33('辦法人登記有什麼好處',corp);if(!g||!(g.related||[]).includes('協會一定要辦法人登記嗎'))fail('辦法人登記有什麼好處','選單應列出「協會一定要辦法人登記嗎」')}
for(const q of ['協會要怎麼辦法人登記，辦了有什麼好處','協會可以辦法人登記嗎，辦了有什麼好處']){const g=g33(q,corp);if(!g||g.title!==corp.title||!/「辦了有什麼好處」這一部分小屏沒有把握/.test(g.summary))fail(q,'應保留答案並說明好處那部分沒有把握，實際「'+(g&&g.title)+'」')}
if(g33('會員有什麼好處',rights))fail('會員有什麼好處','答案有談權利，不該擋');
for(const q of ['協會可以辦法人登記嗎','怎麼辦法人登記','協會一定要辦法人登記嗎'])if(g33(q,corp))fail(q,'沒問好處，不該擋');
if(g33('成立協會有什麼好處',{title:'您是不是要問以下相關的問題？',summary:''}))fail('選單','已經是選單不再處理');

if(bad)throw new Error('test-understanding-20261201-25 失敗 '+bad+' 項');
console.log('test-understanding-20261201-25 全部通過');
