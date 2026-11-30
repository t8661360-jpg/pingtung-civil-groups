/* 理解把關 2026-11-30 第3輪：
   1.「任期到了都不改選／拖著不選」不是在問任期幾年，也不是問改選流程 → 任期已到但未改選
   2.「開大會前幾天要把通知寄出去」是問期限，不是問寄出算不算到達
   3.「賺了錢，剩下的可以分給會員嗎」＝結餘能不能分（含「去年」「今年」也一樣）
   4.「想把會址遷走，要開什麼會」不改寫成「每年要開什麼會」
   5.「要不要辦勸募」不是「不要辦勸募（取消）」
   6. 幫協會墊錢、協會沒錢還，不是「經費不足」也不是「沒錢付薪水」
   7.「解散後用協會名義辦活動」不是「解散後名稱給別人用」
   8.「大會主席可以由總幹事擔任嗎」是問誰主持，不是問總幹事要不要是會員
   9. 里長、議員等公職選舉不是協會改選
   10.「選票顏色」不是「同票」
   11. 把關 J（開除沒說是會員還是員工）、K（公職選舉）、L（兩種團體並列）、M（解散後用名義辦活動） */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const cq=require('./question-understanding.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[{title:'協會怎麼解散'}]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g12=win.__understandingGuard13;
if(typeof g12!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard13');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title||''))fail(q,'不該是「'+(a&&a.title)+'」')};
const focus=(q,want)=>{const f=cq.understand(N(q)).focus;if(f!==want)fail(q,'focus 應為 '+want+'，實際 '+f)};
const stub=(title,summary,extra)=>Object.assign({direct:true,category:'人民團體會務說明',title,summary:summary||title,steps:[],notes:[]},extra||{});
const blocked=(q,a,first)=>{const x=g12(q,a);if(!x)return fail(q,'沒有擋下：'+(a&&a.title));if(first&&(x.related||[])[0]!==first)fail(q,'選單第一則應為「'+first+'」，實際「'+(x.related||[])[0]+'」')};
const passes=(q,a)=>{const x=g12(q,a);if(x)fail(q,'不該擋：'+(a&&a.title)+' → '+x.title)};

/* 1. 任期到了不改選 */
for(const q of ['理事長任期到了都不改選怎麼辦','理是長任期到了都不改選怎麼辦','理事長任期到了拖著不選怎麼辦','理事長任期到了一直不選','任期到了理事長不肯改選怎麼辦','會長任期到了都不改選','理事長任期屆滿故意不改選怎麼辦']){
  titleNot(q,'理事長的任期：跟著理事走');titleNot(q,'改選怎麼辦：任期屆滿前一個月內開會員大會');focus(q,'overdue');}
for(const q of ['會長的任期怎麼算','理事長任期到了要做什麼'])titleHas(q,'理事長的任期：跟著理事走');
titleHas('改選要怎麼辦','改選怎麼辦');

/* 2. 通知期限 vs 寄出算不算到達 */
for(const q of ['開大會前幾天要把通知寄出去','會員大會前幾日要把開會通知寄出','開會員大會前多少天要寄出通知','大會前幾天要把通知單寄出去','理事會前幾天要把通知寄出','開大會前多少日要寄出開會通知']){titleNot(q,'寄出去算不算到達');focus(q,'notice');}
for(const q of ['大會通知寄出去就算到了嗎','開會通知用掛號寄出算送達嗎'])titleHas(q,'寄出去算不算到達');

/* 3. 賺了錢可以分給會員嗎 */
for(const q of ['我們協會去年賺了一些錢，剩下的可以分給會員嗎','協會賺了錢可以分給會員嗎','社團去年賺了一些錢可以平分給大家嗎','協會賺了不少錢，可以分紅給理監事嗎','我們協會今年有剩錢，可以分給會員嗎','去年的結餘可以分給會員嗎'])titleHas(q,'協會的結餘：本站查不到可以分給會員');
titleNot('協會今年結餘超過50萬要繳稅嗎','協會的結餘：本站查不到可以分給會員');
titleNot('協會解散剩下的錢可以分給會員嗎','協會的結餘：本站查不到可以分給會員');

/* 4. 要開什麼會 */
for(const q of ['我們協會上個月剛改選完，新理事長想把會址遷到他家，要開什麼會、要報縣府嗎','新理事長想把會址遷到他家，要開什麼會','協會要改章程，要開什麼會','協會要解散要開什麼會','協會要買房子要開什麼會','協會想調整會費要開哪些會']){
  if(/每年要開/.test(N(q)))fail(q,'不該改寫成每年要開的會：'+N(q));titleNot(q,'協會每年要開的會');}
for(const q of ['協會要開什麼會','社團要開哪些會'])titleHas(q,'協會每年要開的會');

/* 5. 要不要辦勸募 ≠ 取消勸募 */
for(const q of ['協會辦尾牙摸彩要不要辦勸募','協會辦義賣需不需要申請勸募','社團辦園遊會要不要辦理勸募許可','辦摸彩要不要申請勸募','向廠商募獎品要不要申請勸募','協會想辦尾牙摸彩，獎品是廠商送的，要不要辦勸募'])titleNot(q,'勸募活動取消');
for(const q of ['勸募活動不辦了怎麼辦','勸募取消要報嗎'])titleHas(q,'勸募活動取消');

/* 6. 墊錢 */
for(const q of ['我是協會的會計，理事長叫我先墊錢辦活動，之後協會沒錢還我怎麼辦','理事長叫我先墊錢辦活動，協會沒錢還我怎麼辦','我幫協會代墊的錢協會沒錢還怎麼辦','總幹事先墊錢辦活動，協會沒錢還','會計代墊的錢協會沒錢還怎麼辦','理事自己先出錢辦活動協會沒錢還怎麼辦']){
  if(N(q)==='經費不足怎麼辦')fail(q,'不該改寫成經費不足');titleHas(q,'幹部自己先墊錢怎麼還');}
titleHas('協會沒錢辦活動怎麼辦','協會經費不夠');
titleHas('協會沒錢發總幹事薪水怎麼辦','協會沒錢付薪水');

/* 7. 解散後用協會名義辦活動 */
for(const q of ['協會解散後以前的會員還可以用協會名義辦同學會嗎','協會解散後還可以用協會名義辦活動嗎','解散後可以用原來協會的名義辦聚餐嗎','協會解散了，舊會員用協會名義辦聯誼可以嗎','解散以後可以繼續用協會名義對外辦活動嗎','協會解散後可以用協會的名義開同學會嗎'])titleNot(q,'解散後名稱能不能給別人用');
for(const q of ['協會解散後名稱可以給別人用嗎','解散後別人可以用我們的會名嗎'])titleHas(q,'解散後名稱能不能給別人用');

/* 8. 誰當主席 */
for(const q of ['會員大會的主席可以由總幹事擔任嗎','大會主席可以由秘書長擔任嗎','總幹事可以當會員大會主席嗎','會員大會主席可以請總幹事來當嗎','總幹事可以主持會員大會嗎','秘書長可以擔任大會主席嗎'])titleHas(q,'會議誰主持');
titleHas('總幹事一定要是會員嗎','總幹事不一定要是會員');
titleHas('會計可以由非會員擔任嗎','會計、出納不一定要是會員');
titleHas('總幹事可以入會當會員嗎','可以入會當會員嗎');
titleHas('會員大會的主席可以投票嗎','主席可以投票嗎');

/* 9. 公職選舉 */
for(const q of ['里長選舉什麼時候','議員選舉什麼時候投票','村長改選是哪一天','縣長選舉什麼時候','下次鄉長選舉是何時','里長罷免要怎麼投票']){
  focus(q,'other');if(cq.resolve(N(q)))fail(q,'公職選舉不該配協會改選答案');
  const x=g12(q,stub('改選時間：任期屆滿前一個月內'));if(!x||!x.unanswered)fail(q,'把關 K 應改用固定用語');}
passes('里長可以當社區發展協會理事長嗎',stub('里長可以當社區發展協會的理事長或理監事'));
if(cq.understand('社區發展協會理事長選舉什麼時候').focus!=='election-window')fail('社區發展協會理事長選舉什麼時候','協會的選舉仍應判為改選時間');

/* 10. 選票顏色 ≠ 同票 */
for(const q of ['理事跟監事的選票顏色要不一樣嗎','理事和監事的選票顏色可以一樣嗎','選票顏色理事監事要相同嗎','理事選票和監事選票的紙要一樣嗎','選票的格式理事監事一樣嗎'])titleNot(q,'選舉同票');
titleHas('理事選舉兩個人票數一樣怎麼辦','票數相同|同票');

/* 11. 把關 J、L、M */
const LABOR=stub('員工被協會開除或資遣、不服怎麼辦：先看有沒有法定事由，爭議可向縣府勞工主管機關申請調解');
const LABOR2=stub('勞資爭議調解：要看員工的工作地，不是協會登記地');
for(const q of ['被協會開除了，我不服，可以去哪裡講','我被社團開除了可以申訴嗎','協會把我開除我不服','無緣無故被協會開除，可以去哪裡反映','被開除了不服可以告協會嗎']){blocked(q,LABOR,'會員被除名可以申訴嗎');blocked(q,LABOR2,'會員被除名可以申訴嗎');}
for(const q of ['員工被協會開除不服怎麼辦','我是協會的幹事被開除了不服可以去哪裡申訴','總幹事被資遣不服怎麼辦','我在協會上班被開除了不服'])passes(q,LABOR);
const SEATS={title:'理事和監事各要幾個人',category:'法規查詢',summary:'依本縣章程範例，理事最多 15 人',steps:[],notes:[]};
for(const q of ['社區發展協會跟職業工會的理事人數上限','社區發展協會跟職業工會的理事人數上限各是多少','協會和公會的理事人數上限','協會跟工會的理事各要幾位','協會跟合作社的理事任期','公會與協會的會費規定'])blocked(q,SEATS);
passes('協會的理事人數上限',SEATS);
passes('協會和合作社的監事可以是同一人嗎',stub('協會和合作社是不同的組織','協會不會自動變成合作社，合作社要另外依合作社法設立'));
passes('社區發展協會跟職業工會的理事人數上限',Object.assign({},SEATS,{questionState:{focus:'cross-seats'}}));
const DIS=stub('會員都走光了協會會自動解散嗎：不會，仍要依規定辦解散');
for(const q of ['協會解散了，舊會員用協會名義辦聯誼可以嗎','協會解散後還能用協會名義募款嗎','解散後可以用原來協會的名義辦聚餐嗎','協會解散後還可以用協會名義簽約嗎','協會解散後可以用協會的名義開同學會嗎'])blocked(q,DIS,'協會怎麼解散');
passes('協會解散後還可以用協會名義辦活動嗎',stub('清算期間能不能辦活動：法規沒有明文，應以辦清算為主'));
passes('協會解散後名稱可以給別人用嗎',stub('解散後名稱能不能給別人用：法規沒有明文'));

if(bad)throw new Error('test-understanding-20261130-3 失敗 '+bad+' 題');
console.log('understanding-20261130-3 ok');
