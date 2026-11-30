/* 理解把關 2026-11-30 第16輪：
   1. 台語式寫法：按呢＝這樣、（敢）會使…袂＝可以…嗎、攏無來＝都沒來（原本答成監事的職權或難倒小屏）
   2.「圖章」問刻製、大小、規格、協會圖章不見＝圖記（原本難倒小屏）
   3.「會員越來越少／一直減少」＝會員人數太少；接「剩不到三十人」＝會員人數剩不到三十人（原本難倒小屏）
   4.「理事長不開會，會員可以自己召集嗎」＝會員連署請求召開臨時大會（原本只答理事連署）
   5.「理事有請假還會被視同辭職嗎」＝請假算不算無故缺席（原本答成出缺遞補）
   6.「會址設在理事長家，要附租約嗎」不是租活動場地（association-activity-lease.js 不接）
   7. guard24：代寫致詞、辭職信等配到不相干答案 → 小屏沒辦法代寫文件；問致詞要講什麼、問感謝狀而答案沒談 → 選單 */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const lease=require('./association-activity-lease.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[{title:'會員大會怎麼開'},{title:'理監事會議怎麼開'},{title:'會議紀錄有哪些？怎麼寫'}]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g24=win.__understandingGuard24;
if(typeof g24!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard24');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const stub=(title,summary,extra)=>Object.assign({direct:true,category:'人民團體會務說明',title,summary:summary||'',steps:[],notes:[]},extra||{});
const isMenu=x=>x&&/您是不是要問/.test(x.title||'');
const isGhost=x=>x&&/沒辦法代寫文件/.test(x.title||'');

/* 1 台語 */
for(const q of ['阮協會的監事攏無來開會，按呢會使換人袂','理事長攏無來開會敢會使換人','阮協會的理事攏無來開會','阮的監事攏無來開會按呢會使換人袂','理事攏無來開會，按呢敢會使換人'])titleHas(q,'無故缺席');
if(!/這樣可以嗎/.test(N('按呢會使袂')))fail('按呢會使袂','應改寫成「這樣可以嗎」，實際 '+N('按呢會使袂'));
for(const q of ['理事長會當場宣布嗎','會使用到協會的錢嗎','他會當理事無','這樣會使會員不滿無'])if(/可以/.test(N(q)))fail(q,'不該被當成台語改寫：'+N(q));
if(/可以/.test(N('他會當選理事長嗎')))fail('他會當選理事長嗎','「會當選」不是台語的會當');
if(/可以/.test(N('這樣會使協會被解散嗎')))fail('這樣會使協會被解散嗎','「會使協會」不是台語的會使');

/* 2 圖章 */
for(const q of ['協會的圖章要去哪裡刻，有規定大小嗎','社團圖章的規格','圖章要刻多大','圖章尺寸有規定嗎','協會的圖章要刻幾公分','圖章大小有沒有規定'])titleHas(q,'協會的圖記自己刻');
for(const q of ['協會圖章不見了','社團的圖章弄丟了怎麼辦','我們會的圖章遺失了'])titleHas(q,'圖記遺失');
if(/圖記/.test(N('理事長的圖章可以自己刻嗎')))fail('理事長的圖章可以自己刻嗎','理事長個人的章不是協會圖記');

/* 3 會員越來越少 */
for(const q of ['會員人數越來越少剩不到三十個人會怎樣','會員越來越少，現在剩不到30人會怎樣','會員一直減少只剩不到三十人，協會還能維持嗎'])titleHas(q,'會員人數變少還能維持嗎');
for(const q of ['會員一直減少，協會會被解散嗎','會員愈來愈少還能繼續嗎'])titleHas(q,'會員少到幾個人會被解散');
titleHas('會員越來越少會不會被解散','解散');
for(const q of ['會員越來越少會怎樣','會員越來越少怎麼辦'])titleHas(q,'會員人數不夠');
if(/會員人數(太少|剩)/.test(N('合作社社員越來越少會怎樣')))fail('合作社社員越來越少會怎樣','合作社不改寫');
if(/會員人數太少/.test(N('出席大會的會員越來越少怎麼辦')))fail('出席大會的會員越來越少怎麼辦','出席人數的問題不改寫');

/* 4 會員自己召集 */
for(const q of ['理事長一直不開會，我們會員可以自己召集嗎','會長都不開會會員能不能自行召開','理事長拖著不開大會，會員可以自己開嗎','理事長不肯開會，會員可以自行召集嗎','理事長都不開會，會員能自己召開大會嗎','理事長不召開大會會員可以直接召開嗎'])titleHas(q,'會員可以要求開臨時大會');
titleHas('理事長不開會怎麼辦','理事長一直不開會');
if(N('合作社理事長不開會，社員可以自己召集嗎')==='理事長不開大會，會員可以自己召開嗎')fail('合作社','合作社不改寫');

/* 5 有請假 */
for(const q of ['理事有請假還會被視同辭職嗎','理事連續兩次沒來開會會被解任，但是他有請假可以嗎','監事都有請假還算缺席嗎','理事已經請假了還算缺席嗎','理事有先請假會被解任嗎','理監事有事先請假還會視同辭職嗎'])titleHas(q,'連續兩次無故缺席，視同辭職');
titleHas('理事長請假由誰代理','代理');

/* 6 會址要附租約，不是租活動場地 */
for(const q of ['會址想設在理事長家裡可以嗎，要附租約嗎','會址設在理事長家要附租約嗎','協會會址是租的要附租約嗎','協會登記會址要檢附租賃契約嗎','協會會址變更，租約要不要附','理事長家當會址需要提供租約嗎'])if(lease(q))fail(q,'租活動場地規則不該接：'+lease(q).title);
for(const q of ['協會租活動場地要簽租約嗎','理事長用個人名義租活動場地，租約要寫誰','協會會址不變，另外租活動室，房東要求簽三年租約'])if(!lease(q))fail(q,'租活動場地規則應該接');

/* 7 guard24 */
{const meet=stub('會員大會怎麼開','會員大會分定期會和臨時會。',{direct:false,steps:['寄通知','開會','報縣府']});
 const board=stub('理監事會議怎麼開','理事會每三個月開一次。',{direct:false,steps:['寄通知','開會','報縣府']});
 for(const q of ['幫我寫一份會員大會的開場致詞','幫我寫會員大會致詞稿','幫我擬一份理事長的講稿','請幫我寫大會的開場白','可以幫我寫一篇演講稿嗎','幫我寫新聞稿','幫我寫一份企劃書'])if(!isGhost(g24(q,meet)))fail(q,'guard24 A 應回「沒辦法代寫文件」');
 for(const q of ['幫我寫一封辭職信','幫我擬一份辭呈','幫我寫感謝狀','幫我寫邀請函'])if(!isGhost(g24(q,board)))fail(q,'guard24 A 應回「沒辦法代寫文件」');
 const rec=stub('會議紀錄有哪些？怎麼寫','協會常用的會議紀錄有：會員大會紀錄。');
 if(g24('幫我寫理事會的會議紀錄',rec))fail('幫我寫理事會的會議紀錄','有對題答案，不該擋');
 const notice=stub('會員大會：原則上十五日前通知','十五日前通知。');
 if(g24('幫我寫一份開會通知',notice))fail('幫我寫一份開會通知','不在文件清單，不該擋');
 const resign=stub('理事長辭職：辭職書送理事會','辭職要以書面提出。');
 if(g24('幫我寫理事長的辭職書',resign))fail('幫我寫理事長的辭職書','答案有談辭職，不該擋');
 for(const q of ['會員大會理事長致詞要講什麼','理事長致詞稿範本','大會開場白怎麼講','成立大會致詞內容','會員大會致詞怎麼寫','理事長就職致詞要說什麼'])if(!isMenu(g24(q,meet)))fail(q,'guard24 B 應出選單');
 if(g24('會員大會怎麼開',meet))fail('會員大會怎麼開','不該擋');
 if(g24('會員大會議程有哪些',meet))fail('會員大會議程有哪些','不該擋');
 const don=stub('協會可以接受捐款，但要開正式收據、入帳、公告收支','協會可以接受捐款。');
 for(const q of ['協會可以頒感謝狀給捐款人嗎','感謝狀要怎麼申請','協會可以發獎狀嗎','感謝狀可以蓋協會的章嗎','捐款人的感謝狀誰來頒','志工可以領獎狀嗎'])if(!isMenu(g24(q,don)))fail(q,'guard24 C 應出選單');
 const award=stub('績優團體表揚：由縣府辦理評鑑後表揚','評鑑績優的團體，縣府會頒發獎狀表揚。');
 if(g24('績優團體會有獎狀嗎',award))fail('績優團體會有獎狀嗎','答案有談獎狀，不該擋');
 if(g24('協會可以接受捐款嗎',don))fail('協會可以接受捐款嗎','不該擋');}

if(bad)throw new Error('test-understanding-20261130-16 失敗 '+bad+' 筆');
console.log('ok');
