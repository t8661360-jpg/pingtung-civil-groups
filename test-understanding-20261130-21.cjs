/* 理解把關 2026-11-30 第21輪：
   1. 會員說「繳了會費卻沒拿到收據／協會不給收據」→ 收會費要開收據（原本被內建「會費怎麼收」搶答）
   2. 「要辦理事長改選，要先做什麼準備」是問改選前的準備，不是參選理事長的資格，也不是改選時程
   3. 問某一項個人開銷（座車加油、手機費…）能不能用協會的錢，不配「理事長不能繞過理事會自行動用經費」（開頭是「不可以。」）
   4. 中獎、獎品要不要扣稅／繳稅，不配「協會要辦扣繳（薪資、租金、講師費）」也不配「協會收入要不要繳所得稅」
   5. guard29 A：內建「會費怎麼收」沒談到一起收、分期、現金轉帳、收據 → 選單；B：一句兩問其中一件是「可不可以一起收」→ 開頭明講這一部分沒有把握
   6. guard11 F：新任＋前任沒留資料，最後一句另問工作計畫、工作報告、名冊、會址、法人登記時，前半只是背景，不擋 */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[{title:'改選一步一步怎麼辦'},{title:'會員大會怎麼開'},{title:'會費怎麼收'}]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g29=win.__understandingGuard29,g11=win.__understandingGuard11;
if(typeof g29!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard29');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+(a&&a.title)+'」')};

/* 1 繳了會費沒拿到收據 */
for(const q of ['會員繳了會費卻沒拿到收據，可以要求協會開嗎','繳會費沒有收據','我繳了會費協會不開收據','繳會費協會不給收據怎麼辦','交了會費沒拿到收據','繳完會費可以要收據嗎'])
 titleHas(q,'收會費要開收據嗎');
titleHas('會費收了沒開收據怎麼辦','收了錢沒開收據');
titleHas('還沒申請統編能不能收會費開收據','還沒有統編可以開收據');
titleHas('繳會費的收據可以抵稅嗎','能不能抵稅');

/* 2 理事長改選前的準備 */
for(const q of ['要辦理事長改選要先做什麼準備','欲辦理事長改選，愛先做啥物準備','理事長改選之前要先準備哪些東西','理事長改選要先準備什麼','會長改選前要準備什麼','改選要先做什麼準備','理監事改選要先做什麼準備'])
 titleHas(q,'改選前要先做的事');
for(const q of ['想選理事長要先具備什麼條件','參選理事長要先當理事嗎','當理事長要有什麼資格'])titleHas(q,'參選理事長要有什麼資格');
titleHas('理事長改選什麼時候辦','改選時程');
titleNot('選完理事長之後要做什麼','改選前要先做的事');

/* 3 個人開銷能不能用協會的錢 */
for(const q of ['理事長的座車可以用協會的錢加油嗎','理事長的手機費可以用協會的錢付嗎','理事長的油錢可以用協會經費報嗎','理事長的西裝可以用協會的錢買嗎','理事長包的紅包可以用協會的錢嗎','理事長的停車費可以用協會經費支出嗎'])
 {titleNot(q,'理事長不能繞過理事會');titleNot(q,'理事長不能自己決定花錢');titleNot(q,'不能領年終獎金')}
for(const q of ['理事長可以領紅包嗎','理事長可以領年終獎金嗎'])titleHas(q,'不能領年終獎金');
titleHas('理事長可以自己決定花錢嗎','理事長不能');
for(const q of ['理事長可以直接用協會的錢辦活動嗎','理事長可以不經理事會動用經費嗎','理事長可以擅自動用協會經費嗎'])
 {const a=A(q);if(!a||!/理事長不能(繞過理事會|一個人管錢)/.test(a.title))fail(q,'應答理事長不能自行動用經費，實際「'+(a&&a.title)+'」')}

/* 4 中獎、獎品的稅 */
for(const q of ['會員大會抽獎的獎品要扣稅嗎','抽獎獎品要扣稅嗎','協會辦摸彩中獎要繳稅嗎','摸彩中獎的人要扣繳嗎','尾牙抽獎獎金要扣稅嗎','比賽獎金要不要扣繳'])
 {titleNot(q,'協會沒有營利也可能要辦扣繳');titleNot(q,'協會收入要不要繳所得稅');titleNot(q,'薪水、年終獎金要辦扣繳')}
titleHas('年終獎金要扣繳嗎','薪水、年終獎金要辦扣繳');
titleHas('協會要辦扣繳嗎','協會沒有營利也可能要辦扣繳');
titleHas('付講師費要扣繳嗎','講師費要扣稅嗎');
titleHas('協會收入要繳所得稅嗎','協會收入要不要繳所得稅');

/* 5 guard29 */
const builtin={title:'會費怎麼收',category:'法規查詢',summary:'入會費和常年費的金額，由章程訂定或會員大會決議，每個團體都不一樣。想知道某個團體的會費，建議直接聯絡該團體。'};
for(const q of ['入會費和常年會費可以一起收嗎','入會費可以跟常年會費分開收嗎','常年會費可以一次收三年嗎，預收可以嗎','會費可以收現金嗎','會費可以用行動支付嗎','入會費要開發票嗎'])
 {const g=g29(q,builtin);if(!g||!/您是不是要問/.test(g.title))fail(q,'內建「會費怎麼收」應改出選單')}
for(const q of ['入會費多少錢','常年會費要繳多少','會費怎麼收','某某協會的會費是多少'])
 {const g=g29(q,builtin);if(g)fail(q,'不該被 guard29 擋下')}
{const q='入會費和常年會費可以一起收嗎，金額誰決定';const a=A(q);const g=a&&g29(q,a);
 if(!g||!/^您一次問了兩件事/.test(g.summary)||!/一起收/.test(g.summary.slice(0,80)))fail(q,'應在開頭說明「一起收」這一部分沒有把握')}
{const q='會費金額誰決定，可以調漲嗎';const a=A(q);if(a&&g29(q,a))fail(q,'不該被 guard29 改寫')}

/* 6 guard11 F：前半是背景 */
const plan={title:'年度計畫和財務報告什麼時候交',category:'會務辦理',summary:'年度開始前，理事會要編好工作計畫和收支預算表。'};
for(const q of ['我是新任總幹事，上一任沒留資料，請問年度工作計畫什麼時候要送','我剛接總幹事，前任什麼都沒留，工作報告什麼時候要送','新上任的理事長，上一任沒交接，年度計畫什麼時候要交','我剛接手，前任會計沒留資料，請問法人登記要去哪裡辦','我是新任的，前任都沒留，會員名冊多久要更新一次'])
 {const g=g11(q,plan);if(g)fail(q,'最後一句另有明確主題，不該被 guard11 擋下')}
for(const q of ['我是新任總幹事，上一任沒留資料怎麼辦','我剛接理事長，前任什麼都沒留給我，該怎麼辦'])
 {const g=g11(q,plan);if(!g||!/您是不是要問/.test(g.title))fail(q,'前任沒留資料本身是問題，應出交接選單')}

if(bad)throw new Error('理解把關第21輪：'+bad+' 題未通過');
console.log('理解把關第21輪：全部通過');
