/* 理解把關 2026-12-01 第22輪：
   1.「理事長任期幾年可以連任幾次」中間沒有逗號也當成兩個問題；「可以當幾年」＝任期幾年
   2. 理事、監事（不是理事長）問任期＋連任，答案只講任期 → 兩件事分開回答
   3. 合作社「對外募款／辦勸募」＝合作社公益勸募（原本配到收費課程或難倒小屏）
   4. 台語「無愛交接」＝不肯交接
   5.「協會和合作社可以辦勸募嗎」不被「協會不會自動變成合作社」搶答；兩種團體並列問募款不只答合作社
   6. guard29：兩種團體用「跟、和、與」並列問同一件事（沒有「都」字），原答案只談一種 → 分開回答或選單；
      常務理事任期配到互選名額 → 選單；會員大會和理事會比較只答一種會議 → 選單 */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[],
  /* 網站上「理事可以連任幾次」由 index.html 的 focusedQuestionAnswer 回答，這裡用同一則標題代替 */
  focusedQuestionAnswer:q=>/^理事可以連任幾次/.test(q)?{category:'人民團體會務說明',title:'一般協會理事、監事：原則上連選得連任',summary:'現行人民團體法規定，理事、監事除法律另有規定或章程另有限制外，連選得連任。'}:null};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g30=win.__understandingGuard30;
if(typeof g30!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard30');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+no+'」，實際「'+a.title+'」')};
const stub=(title,summary,extra)=>Object.assign({category:'人民團體會務說明',title,summary:summary||'',steps:[],notes:[]},extra||{});
const MENU=x=>x&&/您是不是要問/.test(x.title||'');
const HARD=x=>x&&/難倒小屏/.test(x.title||'');
const SPLIT=x=>x&&/兩種團體|兩件事/.test(x.title||'');

/* 1 任期＋連任沒有逗號 */
for(const q of ['理事長任期幾年可以連任幾次','理事長一任多久能連任幾次','理事任期幾年可以連任幾次','監事任期多久可以連任嗎','理事長任期是幾年最多可以連任幾次','社區發展協會理事長任期幾年可以連任幾次'])
  if(!/(幾年|多久)，/.test(N(q)))fail(q,'任期和連任之間應補上逗號，實際「'+N(q)+'」');
for(const q of ['理事長任期四年可以連任嗎','理事長可以連任幾次','理事長任期幾年','常務理事任期幾年可以連任嗎'])
  if(/，/.test(N(q)))fail(q,'不該補逗號，實際「'+N(q)+'」');
for(const q of ['理事長可以當多久','理事長最多可以做幾年','理事可以當幾年','監事可以做幾年','理事長一任可以當幾年'])
  if(!/任期幾年/.test(N(q)))fail(q,'應改寫成任期幾年，實際「'+N(q)+'」');
for(const q of ['總幹事可以當幾年','合作社理事可以當幾年','志工可以做多久'])
  if(/任期幾年/.test(N(q))&&!/合作社理事任期/.test(N(q)))fail(q,'不該改寫，實際「'+N(q)+'」');
{const g=fs.readFileSync('./answer-guard.js','utf8');if(!/理解把關1201-22：「理事長任期幾年可以連任幾次」/.test(g)||!/termAndRenew30/.test(g))fail('answer-guard.js','沒有第22輪一句兩問的調整')}

/* 2 理事、監事的任期＋連任 */
{const term=stub('一般協會理監事任期：最長四年','一般人民團體理事、監事的每屆任期不得超過四年，實際幾年要看章程。理事長連任另有一次的限制。');
 const f=win.__termAndRenew30;
 if(typeof f!=='function')fail('answer-guard.js','沒有匯出 __termAndRenew30');
 else{
  for(const q of ['理事任期幾年可以連任幾次','監事一任多久可以連任幾次','理監事任期幾年可以連任嗎','理事任期幾年，可以連任幾次','監事任期多久能不能連任'])if(!SPLIT(f(q,term)))fail(q,'理事、監事的任期＋連任應分開回答');
  for(const q of ['理事長任期幾年可以連任幾次','理事任期幾年','理事可以連任幾次','會長任期幾年可以連任幾次'])if(f(q,term))fail(q,'不該改動');
 }}

/* 3 合作社募款 */
for(const q of ['合作社可以對外募款嗎','合作社可以辦勸募嗎','合作社能不能募款','合作社可以公開募款嗎','合作社可以向民眾募款嗎','合作社能辦理勸募嗎'])titleHas(q,'合作社公益勸募');
titleNot('協會可以對外募款嗎','合作社');
titleHas('合作社辦勸募跟協會一樣要申請許可嗎','合作社公益勸募');

/* 4 台語：不肯交接 */
for(const q of ['阮社區的理事長攏無愛交接，欲按怎','舊理事長毋肯移交怎麼辦','前任會長不願意交接','卸任理事長不甘願交接怎麼辦','前理事長都不想移交','理事長毋願交接'])titleHas(q,'前任理事長不移交|不移交');
titleHas('新舊任理事長怎麼交接','交接');

/* 5 兩種團體並列問募款 */
for(const q of ['協會和合作社可以辦勸募嗎','協會跟合作社可以辦募款嗎','協會與合作社能辦勸募嗎','社團和合作社可以辦理勸募嗎','協會跟合作社可以辦活動嗎'])titleNot(q,'不同的組織');
for(const q of ['協會跟合作社都可以對外募款嗎','合作社跟協會可以申請勸募嗎','協會和合作社都可以募款嗎','合作社、協會可以申請勸募嗎','社團跟合作社都能募款嗎'])titleNot(q,'^合作社公益勸募');
for(const q of ['協會可以辦合作社嗎','協會可以變成合作社嗎','協會能不能辦合作社'])titleHas(q,'不同的組織');

/* 6 guard29 */
{const coop=stub('合作社的會議多久開一次：社員大會每年一次、社務會每六個月、理事會和監事會每三個月','合作社的會議，法律有訂最低的開會次數（合作社法第45條）。',{category:'合作社會務'});
 for(const q of ['合作社的理事會跟協會的理事會多久開一次','合作社跟協會的理事會多久開一次','合作社和協會的理事會多久要開一次','合作社與協會的理事會一年要開幾次','合作社的社員大會跟協會的會員大會通知要幾天前寄','合作社跟公會的理事會多久開一次']){const x=g30(q,coop);if(!SPLIT(x)&&!MENU(x))fail(q,'只答合作社，應分開回答或出選單，實際「'+(x&&x.title)+'」')}
 const diff=stub('合作社和協會最大的差別是什麼？','合作社依合作社法，協會依人民團體法。');
 for(const q of ['合作社跟協會可以申請勸募嗎','協會和合作社可以申請補助嗎','協會跟合作社要報稅嗎']){const x=g30(q,diff);if(!SPLIT(x)&&!MENU(x))fail(q,'配到兩種團體差別的總覽，應分開回答或出選單')}
 const both=stub('合作社理事主席和協會理事長的任期規定不一樣','合作社任期最長三年，協會理事長連任以一次為限。');
 if(g30('合作社和協會的理事長可以連任幾次',both))fail('合作社和協會的理事長可以連任幾次','答案兩種團體都有談，不該擋');
 for(const q of ['協會跟合作社可以合辦活動嗎','協會可以跟合作社簽約嗎','協會和合作社可以共用辦公室嗎','協會跟合作社之間可以互相捐款嗎','協會改成合作社要怎麼辦','協會的理事可以同時當合作社的理事嗎'])if(g30(q,coop))fail(q,'兩種團體之間的往來，不是並列問同一件事，不該擋');
 const hard={category:'其他',title:'抱歉，這個問題難倒小屏了',summary:'',unanswered:true,guarded:true};
 if(g30('協會跟合作社可以共用辦公室嗎',hard))fail('協會跟合作社可以共用辦公室嗎','原本的固定用語要維持');
 if(g30('協會會員要退出跟合作社社員要退出要怎麼辦',coop))fail('協會會員要退出跟合作社社員要退出要怎麼辦','兩個完整問句交給一句兩問，不該由這裡接');
 /* B 常務理事任期 */
 const seat=stub('常務理事、常務監事由理事、監事互選，名額不超過總額的三分之一；監事會召集人由常務監事互推','法規只定了上限，實際名額由章程決定。');
 for(const q of ['常務理事任期幾年','常務理事任期幾年可以連任嗎','常務監事一任多久','常務理事的任期是多久','常務理事可以當幾年','常務監事任期是幾年'])if(!MENU(g30(q,seat))&&!HARD(g30(q,seat)))fail(q,'答案沒談任期，應出選單');
 for(const q of ['常務理事要選幾個','常務監事最多幾人','常務理事怎麼選'])if(g30(q,seat))fail(q,'問名額、選法不該擋');
 if(g30('常務理事任期幾年',stub('一般協會理監事任期：最長四年','每屆任期不得超過四年。')))fail('常務理事任期幾年','答案有談任期不該擋');
 /* C 大會和理事會比較 */
 const asm=stub('會員大會要會員過半數出席才能開；一般事項出席過半同意，重大事項要三分之二','會員大會要有全體會員過半數出席，才能作成決議（人民團體法第27條）。');
 for(const q of ['會員大會跟理事會的出席人數規定一樣嗎','會員大會和理事會的出席門檻有什麼不同','理事會跟會員大會的表決門檻一樣嗎','大會和監事會的通知天數一樣嗎','會員大會與理監事會的委託出席規定有什麼差別'])if(!MENU(g30(q,asm))&&!HARD(g30(q,asm)))fail(q,'只答會員大會，應出選單');
 for(const q of ['會員大會的出席人數規定','會員大會要幾個人出席才能開','理事會和監事會可以一起開嗎'])if(g30(q,asm))fail(q,'沒有比較兩種會議，不該擋');
 if(g30('會員大會跟理事會的出席人數規定一樣嗎',stub('會員大會和理事會的出席門檻','會員大會要過半數出席；理事會也要理事過半數出席。')))fail('會員大會跟理事會的出席人數規定一樣嗎','答案兩種會議都有談不該擋');
}
if(bad)throw new Error('test-understanding-20261130-22 失敗 '+bad+' 項');
console.log('test-understanding-20261130-22 ok');
