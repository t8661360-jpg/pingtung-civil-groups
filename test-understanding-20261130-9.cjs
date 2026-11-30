/* 理解把關 2026-11-30 第9輪：
   1.「開理事會幾個人到才算數／要幾個人／多少人到才成會」＝理事會出席門檻，不是理事名額
   2.「解散的時候員工薪水誰付」＝解散後員工怎麼辦，不是薪水由誰訂
   3. 大會手冊、開會資料「一定要印紙本嗎／可以用電子檔嗎」不配大會準備流程（guard17 U）
   4. 協會和合作社的「理事會」通知期限放一起問，不配只講大會通知的答案，也不配合作社社員大會（guard17 T）
   5. 還在問罷免門檻（幾個人連署／同意）的，不是「罷免後能否補選」
   6.「改選完沒報縣府，申請補助會不會有影響」答案沒談補助 → 選單（guard17 S） */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const qu=require('./question-understanding.js');
const pr=require('./association-post-removal-election.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[{title:'改選一步一步怎麼辦'},{title:'會員大會怎麼開'}]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g17=win.__understandingGuard17;
if(typeof g17!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard17');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+(a&&a.title)+'」')};
const stub=(title,summary)=>({direct:true,category:'人民團體會務說明',title,summary:summary||'',steps:[],notes:[]});

/* 1 */
for(const q of ['開理事會幾個人到才算數','理事會幾個人到才算數','開理事會要幾個人','開理事會要多少人到才成會','監事會幾個人到才算數','監事會要幾位到才能開','開監事會至少要幾個人','理事會多少人來才算數'])titleHas(q,'過半數出席才能開');
for(const q of ['理事要幾個人','理事會要選幾個人','協會理事要幾位'])titleHas(q,'理事、監事的名額');
if(!/出席才能開/.test(N('會員大會幾個人到才算數')))fail('會員大會幾個人到才算數','沒有轉成出席才能開');

/* 2 */
for(const q of ['解散的時候員工的薪水誰付','協會解散了員工薪水誰出','解散後幹事的工資誰給','協會解散員工的薪資誰負責','協會解散後員工怎麼辦']){titleHas(q,'協會解散後員工怎麼辦');}
for(const q of ['協會收掉了，欠員工的薪資誰負責','協會解散時還欠總幹事薪水怎麼辦'])titleNot(q,'薪水誰決定|待遇表');
for(const q of ['員工薪水誰決定','總幹事的薪水由誰訂'])titleHas(q,'薪水|待遇');

/* 3 */
for(const q of ['會員大會手冊一定要印紙本嗎','大會手冊可以用電子檔嗎','大會手冊要印幾本','大會手冊可以只給PDF嗎','會員大會手冊可以改用電子檔嗎'])titleNot(q,'開會員大會前的準備');
for(const q of ['大會手冊要寫什麼','會員大會要準備什麼'])titleHas(q,'開會員大會前的準備');
{const st=stub('會員大會怎麼開','會員大會分定期會和臨時會。開會前把紀錄和大會手冊一式二份報縣府。');
 for(const q of ['會員大會資料可以不印嗎','會員大會手冊可以改用電子檔嗎','開會資料可以不用印改傳LINE嗎','大會手冊一定要印紙本嗎','會議資料可以只給PDF嗎'])if(!g17(q,st))fail(q,'guard17 U 應擋下');
 for(const q of ['大會手冊要寫什麼','會員大會要準備什麼資料','大會手冊要報幾份'])if(g17(q,st))fail(q,'guard17 U 不該擋');}

/* 4 */
for(const q of ['合作社理事會和協會理事會開會通知期限一樣嗎','合作社和協會理事會通知期限','協會跟合作社的監事會通知要幾天前','合作社跟協會的理監事會幾天前通知','合作社理事會跟協會理事會開會通知要幾天前']){
 const a=qu.resolve?qu.resolve(q):null;if(a&&/要分別適用規定/.test(a.title))fail(q,'question-understanding 不該用只講大會通知的答案');
 titleNot(q,'合作社每年至少要開一次社員大會');
 if(!g17(q,stub('協會、公會、合作社的差別：目的不同','協會依人民團體法，合作社依合作社法。')))fail(q,'guard17 T 應擋下');}
{const a=qu.resolve&&qu.resolve('合作社和協會的大會通知期限一樣嗎');if(qu.resolve&&(!a||!/要分別適用規定/.test(a.title)))fail('合作社和協會的大會通知期限一樣嗎','大會通知應維持原答案');}
for(const q of ['協會理事會幾天前通知','合作社理事會幾天前通知','合作社和協會的大會通知期限一樣嗎'])if(g17(q,stub('理事會、監事會開會通知：7 日前','理事會議、監事會議要在開會七日前通知。')))fail(q,'guard17 T 不該擋');
titleHas('合作社社員大會幾天前通知','合作社每年至少要開一次社員大會');

/* 5 */
for(const q of ['罷免理事長要幾個人連署，罷免完多久要補選','罷免理事長要幾個人同意，罷免之後誰代理','罷免理事長要多少人簽署才能提，罷免成功後要補選嗎','罷免理事長門檻是幾分之幾同意，通過後誰代理理事長','罷免理事長連署要幾個人，之後怎麼補選','罷免理事長要幾個人連署才能提案，補選誰召集']){
 const a=pr.route(q);if(a)fail(q,'罷免門檻題不該由罷免後補選模組回答：'+a.title);}
for(const q of ['理事長被罷免後可以再選嗎','理事長已經被罷免了，補選他還能參選嗎','罷免理事長後多久要補選']){const a=pr.route(q);if(!a||!/罷免/.test(a.title))fail(q,'罷免後補選題應維持原答案');}

/* 6 */
{const st=stub('改選後忘了報縣府：要盡快補報，法規沒有訂罰款，但可能被縣府警告、限期改善','改選後有兩件事要在期限內報縣府。');
 for(const q of ['我們協會去年改選完沒有報縣府，今年要申請補助會不會有影響','改選沒報備會影響補助嗎','會議紀錄沒送縣府還能申請補助嗎','去年大會紀錄忘記報，申請補助會有問題嗎','理事長換人沒有變更，補助申請會被退件嗎','改選完沒報縣府可以申請補助嗎'])if(!g17(q,st))fail(q,'guard17 S 應擋下');
 for(const q of ['改選完沒有報縣府會怎樣','改選後忘了報縣府怎麼辦','協會可以申請補助嗎'])if(g17(q,st))fail(q,'guard17 S 不該擋');
 if(g17('章程修改沒報備，申請補助會被拒絕嗎',stub('章程有修改沒報縣府核備：要先補報；能不能申請補助，看各補助的規定','能不能申請補助要看補助要點。')))fail('章程修改沒報備','答案有談補助，不該擋');}

if(bad)throw new Error('test-understanding-20261130-9 失敗 '+bad+' 項');
console.log('test-understanding-20261130-9 OK');
