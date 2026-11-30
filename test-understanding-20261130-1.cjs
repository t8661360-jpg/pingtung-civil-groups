/* 理解把關 2026-11-30 第1輪：
   1.「沒辦法人登記」「沒辦法」不是「活動沒辦成」；沒立案想拿補助＝要先立案
   2. 解散的是協會、合作社只是受贈對象 → 不配合作社清算答案，出選單（第一則是協會剩餘財產題）
   3. 剛接手、前任什麼都沒留，答案沒談交接 → 選單
   4.「解散／改選之後，某樣東西怎麼處理」答案完全沒提那樣東西 → 選單
   5. 補助＋法人登記同問，答案只談一邊 → 選單 */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const coopResidue=require('./cooperative-liquidation-residue.js').route;
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[{title:'協會怎麼解散'}]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g11=win.__understandingGuard11;
if(typeof g11!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard11');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+(a&&a.title)+'」')};
const stub=(title,summary,extra)=>Object.assign({direct:true,category:'人民團體會務說明',title,summary:summary||title,steps:[],notes:[]},extra||{});
const blocked=(q,a,first)=>{const x=g11(q,a);if(!x)return fail(q,'沒有擋下：'+(a&&a.title));if(first&&(x.related||[])[0]!==first)fail(q,'選單第一則應為「'+first+'」，實際「'+(x.related||[])[0]+'」')};
const passes=(q,a)=>{const x=g11(q,a);if(x)fail(q,'不該擋：'+(a&&a.title)+' → '+x.title)};

/* 1. 沒辦法人登記 ≠ 活動沒辦成 */
for(const q of ['我們協會成立十年從來沒辦法人登記，現在要申請補助，一定要先登記嗎','協會沒辦法人登記可以申請補助嗎','還沒辦理法人登記的協會能申請縣府補助嗎','沒有辦法人登記可以申請補助嗎','協會一直沒辦登記，補助可以申請嗎','我們沒辦法自己出錢，可以申請補助嗎'])titleNot(q,'活動沒辦成或取消');
for(const q of ['活動沒辦成補助款要還嗎','活動沒辦法辦了補助款要繳回嗎','補助的活動取消了錢要退嗎','活動停辦了補助要繳回嗎','補助的活動沒有辦要還錢嗎'])titleHas(q,'活動沒辦成或取消');
for(const q of ['沒有辦立案的社團可以拿補助嗎','沒有立案可以申請補助嗎','尚未立案的協會可以申請補助嗎'])titleHas(q,'申請補助要先立案嗎');

/* 2. 協會解散、錢給合作社：不配合作社答案 */
const COOPQ=['社區發展協會想解散，剩下的錢可以給合作社嗎','協會解散後剩餘財產可以捐給合作社嗎','我們協會要解散了，剩的錢想送給社區的合作社可以嗎','協會解散，財產可以歸給合作社嗎','社團解散剩下的錢能不能轉給合作社','協會解散後財產可以贈與合作社嗎'];
for(const q of COOPQ){
  titleNot(q,'合作社');
  const c=coopResidue(q);if(c)fail(q,'合作社清算模組不該回答：'+c.title);
  blocked(q,stub('合作社解散後財產：清算人收債、清債後分派剩餘財產',null,{category:'合作社會務'}),'協會解散剩下的錢可以送給其他團體嗎');
  blocked(q,{title:'協會怎麼解散',category:'業務辦理',summary:'解散可以分成三塊',steps:['大會討論剩餘財產歸屬','b','c']},'協會解散剩下的錢可以送給其他團體嗎');
}
for(const q of ['合作社解散剩下的錢可以給協會嗎','合作社解散後剩餘財產歸誰','合作社解散，公積金可以分給社員嗎']){const c=coopResidue(q);if(!c||!/合作社|餘產/.test(c.category+c.title))fail(q,'合作社清算題應由合作社模組回答')}
passes('協會解散剩下的錢可以送給其他團體嗎',stub('解散後的剩餘財產可以捐給別的協會嗎：要看章程怎麼寫'));
passes('合作社解散後剩餘財產歸誰',stub('清償、限制款與普通餘產：不能一概平分',null,{category:'一般合作社｜解散清算'}));

/* 3. 剛接手、前任什麼都沒留 */
const HIRE={title:'總幹事和工作人員怎麼聘',category:'會務辦理',summary:'總幹事等工作人員的職稱、員額及資格條件由理事會訂定，提經理事會通過聘僱。',steps:[],notes:[]};
for(const q of ['我是新接的總幹事，前任什麼都沒留下來，縣府那邊要補什麼資料','我剛當上理事長，上一任什麼都沒留，要去縣府補什麼','剛接手總幹事，前任總幹事沒交接就走了怎麼辦','新上任的秘書長，之前的秘書長都沒留資料','接任會計，上一任會計什麼都沒給我','我是新來的幹事，前任找不到人，資料要去哪裡補'])blocked(q,HIRE,'新舊任理事長要辦交接嗎');
const HAND=stub('新舊任理事長要辦交接：列清冊，新任就任後15日內接收完畢','移交立案證書、圖記，由監交人會同交接。');
passes('我剛當上理事長，上一任什麼都沒留，要去縣府補什麼',HAND);
passes('我是新上任的總幹事，請問預算什麼時候送',stub('年度預算什麼時候編、什麼時候通過'));
passes('總幹事要怎麼聘，前任離職了',HIRE);
for(const q of ['我是新上任的總幹事，前任沒有交接，請問今年的預算要什麼時候送縣府','我剛接任理事長，前任什麼都沒留，會員大會要什麼時候開','新接的會計，上一任沒交接，決算要怎麼報'])passes(q,stub('年度預算什麼時候編、什麼時候通過','預算、決算提大會通過。'));

/* 4. 解散／改選之後，某樣東西怎麼處理 */
const DIS={title:'協會怎麼解散',category:'業務辦理',summary:'解散可以分成三塊：開會、做報表、報縣府。',steps:['寄開會通知','大會討論剩餘財產歸屬、選任清算人','解散決議','繳回立案證書、圖記'],notes:[]};
for(const q of ['解散後協會的臉書粉專要怎麼處理','協會解散之後網站怎麼辦','解散後協會的LINE群組要怎麼處理','解散後我們的會旗歸誰','解散以後協會的制服怎麼辦','解散後原本的招牌要怎麼處理'])blocked(q,DIS);
blocked('改選後原本的名片怎麼辦',stub('協會改選怎麼辦：任期屆滿前一個月內開會員大會選出新理監事','改選要在任期屆滿前一個月內辦理。'));
for(const q of ['協會怎麼解散','解散後剩餘財產怎麼處理','解散後立案證書要怎麼處理','解散後協會的圖記怎麼辦','解散要開什麼會','解散後要怎麼辦'])passes(q,DIS);

/* 5. 補助＋法人登記 */
const LEGAL=stub('協會一定要辦法人登記嗎：不一定，經立案後「得」向法院辦理','人民團體法第11條：立案後得辦理法人登記。申請公益勸募要是公益性社團法人。');
const PERSON=stub('協會可以登記為社團法人：先經縣府核准立案，再向法院聲請登記','可以。');
for(const q of ['我們協會成立十年從來沒辦法人登記，現在要申請補助，一定要先登記嗎','協會沒辦法人登記可以申請補助嗎','還沒辦理法人登記的協會能申請縣府補助嗎','要先登記法人才能拿補助嗎','申請縣府補助需要社團法人資格嗎']){blocked(q,LEGAL,'申請補助要不要先立案');}
blocked('申請補助一定要有法人登記嗎',PERSON,'申請補助要不要先立案');
passes('協會一定要辦法人登記嗎',LEGAL);
passes('法人登記要準備什麼文件',PERSON);
passes('申請補助要不要先立案',stub('申請補助要先立案嗎：要，補助對象是經主管機關立案的團體'));
if(bad)throw new Error('test-understanding-20261130-1 失敗 '+bad+' 題');
console.log('understanding-20261130-1 ok');
