/* 理解把關 2026-12-01 第24輪：
   1.「開會員大會可以申請補助嗎」「開大會的錢可以跟縣政府申請嗎」＝補助款可以辦會員大會嗎（原本出選單或難倒小屏）
   2.「理事長辭職要寫辭職書嗎，還有誰來代理」不配「理事、監事不能委託別人出席」
   3.「理事長的印章可以刻兩顆嗎」問的是理事長個人的章，不配「圖記可以刻幾個」
   4. 協會和合作社並列問解散後剩下的錢，不只答合作社（交給兩種團體分開回答或選單）
   5. guard32：問當選證書，答案沒提到當選證書 → 固定用語；交接要不要請里長、律師見證，答案只講要辦交接 → 選單 */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g32=win.__understandingGuard32;
if(typeof g32!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard32');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+no+'」，實際「'+a.title+'」')};
const stub=(title,summary,extra)=>Object.assign({category:'人民團體會務說明',title,summary:summary||'',steps:[],notes:[]},extra||{});
const MENU=x=>x&&/您是不是要問/.test(x.title||'');
const HARD=x=>x&&/難倒小屏/.test(x.title||'');

/* 1 開會的錢申請補助 */
for(const q of ['開會員大會可以申請補助嗎','會員大會的經費可以申請縣府補助嗎','開大會的錢可以跟縣政府申請嗎','辦會員大會能不能申請補助','理監事會議可以申請補助嗎','召開會員代表大會可以向縣府申請補助嗎','我們協會開理事會可以申請補助嗎'])titleHas(q,'補助款可以辦會員大會、理監事會議嗎');
for(const q of ['辦活動可以申請補助嗎','協會可以申請補助嗎','會員大會的便當可以申請補助嗎','合作社開社員大會可以申請補助嗎','大會可以申請嗎','會員大會可以申請延期嗎'])titleNot(q,'補助款可以辦會員大會、理監事會議嗎');

/* 2 理事長辭職＋誰代理 */
for(const q of ['理事長辭職要寫辭職書嗎，還有誰來代理','理事長辭職了，還有誰可以代理','理事長請辭要書面嗎，還有由誰代理','會長辭掉了，誰來代理','理事長辭職誰代理他的職務','理事長過世了誰代理','理事長不做了誰來代理']){titleNot(q,'不能委託別人出席');titleHas(q,'理事長請辭|理事長出缺')}
for(const q of ['理事可以請別人代理出席理事會嗎','理事可以找人代理出席嗎','監事不能來可以委託別的監事代理嗎'])titleHas(q,'不能委託別人出席');

/* 3 理事長個人的章 */
for(const q of ['理事長的印章可以刻兩顆嗎','理事長的私章可以多刻一顆備用嗎','會長的章可以刻幾顆','理事長印章可以刻兩個嗎','負責人的印章可以多刻一顆嗎','理事長的職章可以刻幾個'])titleHas(q,'圖記和理事長個人章不一樣');
for(const q of ['圖記可以刻兩顆嗎','協會的印章可以刻幾個','協會圖記可以多刻一顆備用嗎'])titleHas(q,'圖記可以刻幾個');
titleNot('理事長印章遺失怎麼辦','圖記和理事長個人章不一樣');

/* 4 協會和合作社並列問解散餘產 */
{const cl=require('./cooperative-liquidation-residue.js');const route=cl.route||cl.cooperativeLiquidationResidue||cl;
 if(typeof route==='function'){
  for(const q of ['協會跟合作社解散剩下的錢怎麼分','合作社跟協會解散剩下的錢怎麼分','合作社和協會解散後剩餘財產怎麼處理','協會與合作社解散後的財產歸誰','合作社要解散跟協會要解散，剩下的錢怎麼分','社團和合作社解散後剩下的錢怎麼分']){const a=route(N(q));if(a)fail(q,'兩種團體並列不該只用合作社餘產規則回答，實際「'+a.title+'」')}
  for(const q of ['合作社解散剩下的錢怎麼分','合作社解散後公益金可以分嗎']){const a=route(N(q));if(!a)fail(q,'合作社單獨問餘產應維持原答案')}
 }else fail('cooperative-liquidation-residue.js','找不到 route 匯出')}
if(N('合作社要解散跟協會要解散，剩下的錢怎麼分')!=='合作社跟協會解散剩下的錢怎麼分')fail('合作社要解散跟協會要解散','應整理成並列問法，實際「'+N('合作社要解散跟協會要解散，剩下的錢怎麼分')+'」');
if(N('協會要解散跟協會要解散怎麼辦')!=='協會要解散跟協會要解散怎麼辦')fail('同一種團體','不該改寫');

/* 5a 當選證書＝當選證明書 */
for(const q of ['理事長當選證書怎麼申請','理事長當選證書去哪裡申請','會長的當選證書要向誰申請','當選證書怎麼申請','理事長當選證書怎麼拿','理事長當選證書要去哪裡領'])titleHas(q,'理事長當選證明書怎麼申請');
for(const q of ['理監事當選證書可以自己印嗎','理事長當選證書不見了怎麼辦','理事長當選證書可以裱框掛在會址嗎','當選證書誰發'])titleNot(q,'理事長當選證明書怎麼申請');

/* 5 guard32 */
{const duty=stub('監事的職權是什麼','監事會的工作主要是監察理事會、查核協會財務、審核年度決算。');
 for(const q of ['理監事當選證書可以自己印嗎','當選證書誰發','理事長當選證書不見了可以補發嗎','當選證書要蓋誰的章','理事的當選證明書縣府會發嗎','理事長當選證明書不見了可以補發嗎']){const x=g32(q,duty);if(!HARD(x)&&!MENU(x))fail(q,'答案沒提到當選證書，應出選單或固定用語')}
 if(g32('當選證書誰發',stub('當選證書由團體發給','理事長當選證書由團體自行製發。')))fail('當選證書誰發','答案有談當選證書時不該擋');
 if(g32('監事的職權是什麼',duty))fail('監事的職權是什麼','不該擋');
 const hand=stub('新舊任理事長要辦交接：列清冊，新任就任後15日內由新理事長會同監交人接收完畢','要。每屆理事、監事改選前，團體要造具清冊，移交給新任理事長和監交人。監交人由新任監事會召集人擔任。');
 for(const q of ['理事長交接要請里長見證嗎','交接要請律師在場見證嗎','新舊理事長交接需要找村長見證嗎','移交的時候要不要請公正人士在場','交接要找議員來作證嗎','交接時要請派出所警察到場嗎'])if(!MENU(g32(q,hand)))fail(q,'答案沒談見證，應出選單');
 for(const q of ['交接要找誰監交','新舊任理事長要辦交接嗎','理事長交接要請縣府派人來嗎','監交人是誰'])if(g32(q,hand))fail(q,'不該擋');}
{const g=fs.readFileSync('./answer-guard.js','utf8');if(!/understandingGuard32\(q, a\)/.test(g))fail('answer-guard.js','guard32 沒有接進把關鏈')}
if(bad)throw new Error('理解把關1201第24輪：'+bad+' 項不符');
console.log('理解把關1201第24輪：全部通過');
