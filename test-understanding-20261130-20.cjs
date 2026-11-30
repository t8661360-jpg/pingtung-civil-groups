/* 理解把關 2026-11-30 第20輪：
   1.「圖計／圖紀」＝圖記（錯字；原本難倒小屏）
   2.「人數不夠三十個還可以成立協會嗎」＝發起人不到三十人（原本出選單）
   3.「立案之後一定要去法院登記嗎」＝協會一定要辦法人登記嗎（原本出選單）
   4.「解散後剩下的錢可以分給理監事嗎」問剩餘財產歸屬（原本答成監事至少三人）
   5. guard28：茶水費、便當費上限配到理監事名額 → 選單；自己的車被偷配到車子登記到協會 → 固定用語；
      「要換理事長怎麼辦」直接答罷免 → 選單；摸彩、長照據點答案沒談 → 選單
   6. 合作社社員兼協會理事長的模組不搶「協會的錢可以存到合作社嗎」
   7. 立案階段模組不搶「成立大會後多久要開第一次理事會」
   8. 一句兩問：另一半的答案兩半都有談到就用它；問怎麼選的那一半沒答到就分開答；後半只有「任期多久」也算第二問 */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[{title:'理事和監事各要幾個人'},{title:'房子、土地、車子怎麼登記到協會'},{title:'怎麼成立社會團體'}]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g28=win.__understandingGuard28;
if(typeof g28!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard28');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+no+'」，實際「'+a.title+'」')};
const normIs=(q,want)=>{if(N(q)!==want)fail(q,'正規化應為「'+want+'」，實際「'+N(q)+'」')};
const normNot=(q,no)=>{if(N(q)===no)fail(q,'不該改寫成「'+no+'」')};
const stub=(title,summary,extra)=>Object.assign({category:'業務辦理',title,summary:summary||'',steps:[],notes:[]},extra||{});
const MENU=x=>x&&/您是不是要問/.test(x.title||'');
const HARD=x=>x&&/難倒小屏/.test(x.title||'');

/* 1 圖記錯字 */
for(const q of ['協會的圖計弄丟了要怎麼辦','協會的圖紀不見了怎麼辦','圖計壞掉了可以重刻嗎','圖計遺失要登報嗎','我們會的圖計掉了','圖紀磨損了要換新'])titleHas(q,'圖記遺失、損壞或要換新');
titleHas('協會圖計要怎麼刻','圖記自己刻');

/* 2 不到三十人 */
for(const q of ['人數不夠三十個還可以成立協會嗎','找不到三十個人可以成立社團嗎','成立協會發起人沒有30人怎麼辦','籌組協會人數不足三十人可以嗎','不到30個人能不能申請成立協會','想成立協會但是湊不到三十人可以嗎'])normIs(q,'發起人不到三十人可以成立協會嗎');
for(const q of ['合作社社員不到三十人可以成立嗎','會員大會出席不到三十人可以開會嗎','協會理事不到三十人可以嗎','社區發展協會人數不到三十人可以成立嗎'])normNot(q,'發起人不到三十人可以成立協會嗎');

/* 3 立案後法院登記 */
for(const q of ['立案之後一定要去法院登記嗎','協會立案後還要去法院登記嗎','協會成立後需要到法院登記嗎','立案了是不是還要跑法院登記','社團立案以後要不要去地方法院登記','拿到立案證書必須去法院辦登記嗎'])titleHas(q,'協會一定要辦法人登記嗎');
for(const q of ['合作社成立後要去法院登記嗎','協會怎麼辦法人登記','理事長換人要去法院變更登記嗎','協會解散後要去法院登記嗎'])normNot(q,'協會一定要辦法人登記嗎');

/* 4 剩餘財產分給理監事 */
for(const q of ['解散後剩餘財產可以分給理監事嗎','協會解散剩下的錢可以分給理事長嗎','解散後剩的錢可以平分給理監事嗎','協會收掉以後存款可以發給幹部嗎','清算後剩餘財產可以歸給發起人嗎','協會解散後剩下的錢要給誰，可以分給理監事嗎','解散後剩餘的錢可以分給總幹事嗎'])titleHas(q,'協會解散後的剩餘財產');
for(const q of ['解散後剩餘財產可以分給理監事嗎','協會解散後財產可以分給監事嗎'])titleNot(q,'監事至少要三人');
normNot('合作社解散後剩下的錢可以分給理事嗎','協會解散後剩下的錢要給誰');
titleHas('監事不到三個人可以嗎','監事至少要三人');

/* 5 guard28 */
const seats=stub('理事和監事各要幾個人','理事不得超過二十七人。');
for(const q of ['理監事會議的茶水費上限多少','開會的茶水費上限多少','理監事的便當費用上限多少','理監事會議紀念品金額上限','理事會點心費用上限是多少','理監事誤餐費上限多少'])if(!MENU(g28(q,seats)))fail(q,'費用上限配到名額應出選單');
for(const q of ['理事名額上限多少','理監事最多幾個人','監事名額上限是多少','理事人數上限','理事和監事各要幾位'])if(g28(q,seats))fail(q,'問名額不該被 guard28 擋');
const car=stub('房子、土地、車子怎麼登記到協會','登記在協會名下。');
for(const q of ['我的機車被偷了怎麼辦','我的汽車被偷了','車子被拖吊要去哪裡領','機車罰單怎麼繳','我家土地被占用怎麼辦','房子漏水要找誰'])if(!HARD(g28(q,car)))fail(q,'個人車輛房地問題應回固定用語');
for(const q of ['協會的車子要登記在誰名下','協會買的土地怎麼登記','車子可以過戶給協會嗎','捐一台機車給協會怎麼辦','土地要登記在協會名下'])if(g28(q,car))fail(q,'協會財產登記不該被 guard28 擋');
const recall=stub('罷免理事長：書面提出、三分之一選舉人簽署，會議出席過半、三分之二同意才通過','罷免理事長的步驟');
for(const q of ['協會要換理事長怎麼辦','阮協會欲換理事長，愛按怎辦','理事長要換人要辦什麼手續','想換理事長要怎麼做','社團要換會長手續怎麼辦','要換一個新的理事長要怎麼做'])if(!MENU(g28(q,recall)))fail(q,'換理事長沒講原因應出選單');
for(const q of ['我們想換掉理事長','理事長都不做事想把他換掉','理事長怎麼罷免','理事長任期中途想換人可以嗎','理事長亂搞想換人怎麼辦','罷免理事長要幾個人連署'])if(g28(q,recall))fail(q,'明確要罷免、撤換的不該出選單');
const raise=stub('向社會大眾募款要先申請許可；只有勸募團體可以辦，沒經許可募到的錢要返還','勸募團體基於公益目的向外募集財物。');
for(const q of ['我們協會想辦摸彩活動又想對外募款，要申請什麼','募款活動可以辦摸彩嗎','募款餐會可以抽獎嗎','協會可以賣彩券募款嗎','募款園遊會可以辦賓果嗎'])if(!MENU(g28(q,raise))&&!HARD(g28(q,raise)))fail(q,'摸彩抽獎答案沒談應出選單');
if(g28('對外募款要申請什麼',raise))fail('對外募款要申請什麼','不該被擋');
if(g28('摸彩的獎品可以報帳嗎',stub('活動獎品核銷','摸彩獎品要有領據。')))fail('摸彩的獎品可以報帳嗎','答案有談摸彩不該擋');
const setup=stub('怎麼成立社會團體','發起人三十人以上。',{steps:[['送件','理事長照片三張']]});
for(const q of ['長照C據點要怎麼成立','長照據點補助怎麼申請','社區想做長照站要找誰','C據點補助怎麼申請','長照巷弄站怎麼申請'])if(!MENU(g28(q,setup))&&!HARD(g28(q,setup)))fail(q,'長照據點答案沒談應出選單');
if(g28('理事長照片要幾張',setup))fail('理事長照片要幾張','「理事長照片」不是長照');
if(g28('長照據點怎麼申請',stub('關懷據點核定了，不等於有長照機構許可','長照機構的設立要另外申請。')))fail('長照據點怎麼申請','答案有談長照不該擋');

/* 6、7 模組排除詞 */
{const c=fs.readFileSync('./cooperative-concurrent-offices.js','utf8');if(!/理解把關1130-20/.test(c))fail('cooperative-concurrent-offices.js','沒有存款問題的排除');
 const f=fs.readFileSync('./association-formation-stage.js','utf8');if(!/理解把關1130-20/.test(f))fail('association-formation-stage.js','沒有第一次理事會的排除');
 const h=fs.readFileSync('./index.html','utf8');if(!/理解把關1130-20/.test(h))fail('index.html','specificName 沒有存款問句的排除');
 const g=fs.readFileSync('./answer-guard.js','utf8');if(!/electMiss20/.test(g)||!/理解把關1130-20：另一半的答案/.test(g))fail('answer-guard.js','沒有一句兩問的第20輪調整')}
{const fs2=require('./association-formation-stage.js').route;
 for(const q of ['成立大會後多久要開第一次理事會','成立大會之後第一次理事會幾天內要開','成立大會開完多久要開第一次理監事會','成立大會開完後首次理事會什麼時候開'])if(fs2(q))fail(q,'立案階段模組不該接第一次理事會的期限');
 for(const q of ['成立大會開完多久要送立案','成立大會後多久要申請立案','已開成立大會，多久內要辦法人登記'])if(!fs2(q))fail(q,'立案階段模組應該照常回答');
 const mc=require('./cooperative-concurrent-offices.js').memberChair;
 for(const q of ['理事長同時是合作社社員，可以把協會的錢存到合作社嗎','理事長是合作社的社員，協會的錢放合作社可以嗎','協會理事長是合作社社員，協會的經費可以存在合作社嗎','協會理事長可以去合作社開戶存協會的錢嗎，他是社員'])if(mc(q))fail(q,'兼職模組不該接存款問題');
 for(const q of ['合作社社員可以當協會理事長嗎','我是合作社社員想選協會理事長可以嗎'])if(!mc(q))fail(q,'兼職模組應該照常回答')}

if(bad)throw new Error('test-understanding-20261130-20 失敗 '+bad+' 項');
console.log('test-understanding-20261130-20 ok');
