/* 理解把關 2026-11-30 第19輪：
   1. 理事長暫時出國（問可不可以、誰代理）走「理事長暫時不能視事」，不配「理監事移居國外算不算出缺」，也不配「出國費用可不可以報」（「出國」的「出」不是付款動詞）
   2. 句子在問親屬（理事長的弟弟、太太…當監事）時，「會員選出來的」不觸發「理事長不是會員直接選」
   3. 口語「入會申請被打槍／打回票／刷掉／駁回」＝入會申請被拒絕（原本出選單）
   4. guard27 A：問要不要拍照、錄影，答案沒談到 → 選單（原本「理事長交接時要拍照嗎」被答成「要。…交接清冊」）
   5. guard27 B：人數不夠卻已經選了，問選舉有效嗎、算數嗎，答案沒談效力 → 選單；「理監事怎麼產生」不接這種題 */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[{title:'改選一步一步怎麼辦'},{title:'會員大會怎麼開'}]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g27=win.__understandingGuard27;
if(typeof g27!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard27');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+(a&&a.title)+'」')};
const guarded=q=>{const a=A(q);if(!a)return;const g=g27(q,a);if(!g||!/您是不是要問|難倒小屏/.test(g.title))fail(q,'應出選單，實際「'+a.title+'」')};
const notGuarded=q=>{const a=A(q);if(!a)return fail(q,'沒有答案');const g=g27(q,a);if(g)fail(q,'不該被 guard27 擋下（原答案「'+a.title+'」）')};

/* 1 理事長暫時出國 */
for(const q of ['理事長出國三個月可以嗎，要找誰代理','理事長出國可以嗎','理事長要出國一個月會務怎麼辦','會長出國半年可以嗎','理事長去國外兩個月，誰代理','理事長出差一個禮拜要找人代理嗎','理事長人在國外，會務誰處理'])
 titleHas(q,'理事長暫時不能視事');
for(const q of ['理事移民了還能當理事嗎','理事長移居國外還能當嗎','監事出國算出缺嗎','理事出國半年算出缺嗎'])titleHas(q,'移居國外');
for(const q of ['理事長出國旅費可以報嗎','理事長出國的機票可以報帳嗎','理事出差交通費可以出嗎'])titleHas(q,'出國或出差的費用可不可以報');
titleNot('幹部出國可以嗎','出國或出差的費用');
titleNot('總幹事出差可以嗎','出國或出差的費用');

/* 2 親屬＋「會員選出來的」 */
for(const q of ['如果監事同時也是理事長的弟弟，但是是會員選出來的，可以嗎','理事長的太太被會員選為監事可以嗎','理事長的兒子也被大會選上理事可以嗎','理事長和常務監事是兄弟，都是會員選的，合法嗎','夫妻都被會員選為理事可以嗎','理事長的哥哥是大會選出來的監事有問題嗎'])
 titleHas(q,'親屬可以同時當理事或監事');
for(const q of ['理事長是誰選的','理事長可以由會員直接選嗎','理事長是會員直接選的嗎'])titleHas(q,'理事長不是會員直接選');

/* 3 入會被打槍 */
for(const q of ['入會申請被理事會打槍，可以申訴嗎','入會被打槍怎麼辦','我申請加入協會被打回票','入會申請被駁回可以怎麼辦','想加入協會被刷掉了','理事會不給過我的入會申請'])
 titleHas(q,'被拒絕可先請協會說明理由');
if(/拒絕/.test(N('預算被打回票怎麼辦')))fail('預算被打回票怎麼辦','不該改寫成拒絕');
if(/拒絕/.test(N('章程被縣府駁回怎麼辦')))fail('章程被縣府駁回怎麼辦','不該改寫成拒絕');
if(/拒絕/.test(N('提案沒過可以再提嗎')))fail('提案沒過可以再提嗎','不該改寫成拒絕');

/* 4 拍照、錄影 */
for(const q of ['理事長交接時要拍照嗎','理事長交接要錄影嗎','交接要拍照嗎','交接清冊要拍照嗎','新舊任理事長交接需要合照嗎','移交印信的時候要不要錄影存證'])guarded(q);
for(const q of ['交接要辦什麼','理事長交接要列清冊嗎','新舊任理事長交接要多久完成','開會可以錄音嗎','理事會的會議紀錄可以用錄音代替嗎'])notGuarded(q);

/* 5 人數不夠卻選了，有效嗎 */
for(const q of ['會員大會出席人數不夠選出來的理監事有效嗎','出席人數不足選出的理事算數嗎','沒過半就選理監事有效嗎','人數不夠還是選了理事長這樣算嗎','大會人數不足選出來的監事無效嗎','流會了但是已經投票選理事，有效嗎']){
 titleNot(q,'理事、監事怎麼產生');{const a=A(q);if(a&&/依規定不能辦理選舉/.test(a.title||''))continue;}guarded(q);} /* 交叉巡檢1130第19輪：已有談效力（選罷辦法第20、25條）的直接答案時，接受直接答案 */
for(const q of ['改選當天人數不夠怎麼辦','會員大會人數不夠怎麼辦','通訊選舉有效嗎'])notGuarded(q);
for(const q of ['理事怎麼選出來的','監事是誰選的'])titleHas(q,'理事、監事怎麼產生');

if(bad)throw new Error('理解把關第19輪：'+bad+' 題未通過');
console.log('理解把關第19輪：全部通過');
