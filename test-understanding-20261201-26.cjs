/* 理解把關 2026-12-01 第26輪：
   1. 台語「幾工」＝幾天；只問通知單要提早幾天寄，不配「通知：依應出席名冊」
   2.「選票上要蓋什麼章」「選票上要蓋協會的章嗎」交給選票印章那一則（原本配到改選流程，或被當成團體名稱查名冊）
   3.「會員大會已經通過預算，後來錢不夠，可以直接改嗎」＝預算通過後可以修改嗎（原本出選單、配到大會出席門檻或經費來源）
   4.「解散公告要登報幾天」的「報」是登報，不配「解散要報縣府」
   5.「理事長生病住院協會要出慰問金嗎」不配「理事長暫時不能視事」
   6.「會員大會的場地要多大」不配「開會地點不一定要在會址」
   7. guard34：問用台語／英文寫、慰問金紅白包、場地多大，答案完全沒提到 → 選單或固定用語 */
const fs=require('fs'),vm=require('vm');
const r=require('./round-fixes.js');
const list=JSON.parse(fs.readFileSync('./data/keyword-questions.json','utf8')).questions;
const win={keywordQuestions:()=>list};
const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},console,localStorage:{getItem:()=>null,setItem(){}},
  verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,KB:[]};
vm.createContext(ctx);vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
const g34=win.__understandingGuard34;
if(typeof g34!=='function')throw new Error('answer-guard.js 沒有匯出 __understandingGuard34');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+no+'」，實際「'+a.title+'」')};
const stub=(title,summary,extra)=>Object.assign({category:'人民團體會務說明',title,summary:summary||'',steps:[],notes:[]},extra||{});
const BLOCK=x=>x&&/您是不是要問|難倒小屏/.test(x.title||'');

/* 1 幾工＝幾天 */
for(const q of ['阮協會的會員大會通知單愛提早幾工寄','會員大會通知愛提早幾工寄','大會通知要幾工前寄出去','會員大會要提早幾工通知會員','理事會開會通知愛幾工前寄','阮協會開會員大會愛幾工前通知'])if(!/幾天/.test(N(q))||/幾工/.test(N(q)))fail(q,'「幾工」應整理成「幾天」，實際「'+N(q)+'」');
for(const q of ['幾個工作天會核准','補助要幾工作天才會下來'])if(/幾天/.test(N(q)))fail(q,'「工作天」不該改寫，實際「'+N(q)+'」');
{const vmq={};const c2={window:vmq,console};c2.globalThis=c2;vm.createContext(c2);vm.runInContext(fs.readFileSync('./verified-mixed-questions.js','utf8'),c2);
 const fns=Object.keys(vmq).filter(k=>typeof vmq[k]==='function');
 const hit=q=>fns.some(k=>{try{const a=vmq[k](q);return a&&/依應出席會員或會員代表名冊/.test(a.title||'')}catch(e){return false}});
 for(const q of ['阮協會的會員大會通知單愛提早幾工寄','我們協會的會員大會通知單要提早幾天寄','會員大會通知單要提早幾天寄','開大會的通知單要幾天前寄','會員大會通知單多久前要寄','大會通知單要提前幾日寄出'])if(hit(q))fail(q,'只問提早幾天，不該配「通知：依應出席名冊」');}

/* 2 選票要蓋什麼章 */
{const ballot=require('./association-ballot-authentication.js');
 for(const q of ['選票上要蓋什麼章','選票上要蓋協會的章嗎','選票要蓋哪個章','選票上面需要蓋協會的印章嗎','選舉票要蓋誰的章','選票上要蓋理事長的章嗎','選票要蓋章嗎','選票要蓋圖記嗎']){const a=ballot(q);if(!a||!/選票/.test(a.title||''))fail(q,'應由選票印章那一則回答，實際「'+(a&&a.title)+'」')}
 for(const q of ['選票要怎麼做','選票上要印什麼'])if(ballot(q))fail(q,'不該配選票印章那一則');}
for(const q of ['選票上要蓋什麼章','選票要蓋什麼章','選票上要蓋協會的章嗎'])titleNot(q,'選票哪些情形算無效');
{const h=fs.readFileSync('./index.html','utf8');if(!/\(選票\|要蓋\|蓋章\|住院\|生病/.test(h))fail('index.html','specificName 沒有排除「選票上要蓋協會」這類問句');}

/* 3 預算通過後想改 */
for(const q of ['如果會員大會已經通過預算，但是後來錢不夠，可以直接改嗎','預算大會通過了，年中發現經費不夠可以改嗎','會員大會通過的預算可以直接改嗎','預算通過後理事長可以自己改嗎','預算過了以後可以再調整嗎','大會通過的預算能不能修改','預算已經通過但錢不夠用怎麼辦','預算通過後可以變更嗎'])titleHas(q,'預算中途可以修改嗎|預算不夠或超支');
for(const q of ['預算要經過會員大會通過嗎','決算要大會通過嗎','預算一定要大會同意嗎'])titleHas(q,'預算和決算都要提會員大會通過');
titleHas('章程通過後可以直接改嗎','章程可以直接改嗎');
for(const q of ['預算沒通過怎麼辦','預算還沒通過可以先改嗎','補助預算通過後可以變更嗎'])titleNot(q,'預算中途可以修改嗎|預算不夠或超支');

/* 4 解散公告登報 */
for(const q of ['解散公告要登報幾天','解散要登報幾次','解散公告要貼幾天','解散要公告幾天才算數','解散要登報嗎','協會解散要刊登報紙多久'])titleHas(q,'解散要不要登報');
for(const q of ['解散後多久要報縣府','解散要通知縣府嗎','解散要報備嗎幾天內'])titleHas(q,'解散要報縣府');

/* 5 住院慰問金 */
for(const q of ['理事長生病住院協會要出慰問金嗎','理事長住院可以用協會的錢買水果探病嗎','理事長開刀協會可以送花籃嗎','理事長住院協會要包紅包嗎','理事長生病的醫藥費協會可以出嗎','理事長受傷協會可以給慰問金嗎'])titleNot(q,'暫時不能視事');
for(const q of ['理事長生病住院誰代理','理事長出國誰代理','理事長開刀住院一個月協會怎麼辦'])titleHas(q,'暫時不能視事');

/* 6 場地多大 */
for(const q of ['會員大會的場地要多大','開會場地要幾坪','會員大會場地坐不下怎麼辦','理事會的會場大小有規定嗎','大會場地要能容納多少人','會員大會場地要怎麼佈置'])titleNot(q,'開會地點不一定要在會址');
for(const q of ['會員大會一定要在會址開嗎','會員大會的場地有規定嗎','會員大會要在哪裡開'])titleHas(q,'開會地點不一定要在會址');

/* 7 guard34 */
{const rec=stub('會議紀錄有哪些？怎麼寫','協會常用的會議紀錄有：會員大會紀錄、理監事聯席會議紀錄、理事會紀錄、監事會紀錄。');
 for(const q of ['理事會的會議紀錄可以用台語寫嗎','會議紀錄可以用英文寫嗎','會議紀錄可以用客語寫嗎','會議紀錄要翻譯成英文嗎','會員大會可以用台語開會嗎','開會可以講客家話嗎','選票可以用台語唱票嗎說明'])if(!BLOCK(g34(q,rec)))fail(q,'答案沒提到那種語言，應出選單或固定用語');
 for(const q of ['會議紀錄要怎麼寫','會議紀錄可以用手寫嗎','會議紀錄有哪些'])if(g34(q,rec))fail(q,'不該擋');
 if(g34('協會可以取英文名稱嗎',stub('協會名稱可以用英文嗎','立案審查的是中文名稱，英文名稱可以另外加註。')))fail('協會可以取英文名稱嗎','答案有談英文時不該擋');
 const away=stub('理事長暫時不能視事（生病、出國）','理事長暫時不能做事，要看章程有沒有訂代理順序。');
 for(const q of ['理事長生病住院協會要出慰問金嗎','理事住院協會可以送花籃嗎','會員過世協會要包白包嗎','理監事結婚協會可以包紅包嗎','會員住院協會可以送慰問金嗎','理事長的父親過世協會要送奠儀嗎'])if(!BLOCK(g34(q,away)))fail(q,'答案沒提到慰問金，應出選單或固定用語');
 if(g34('理事長生病住院誰代理',away))fail('理事長生病住院誰代理','不該擋');
 if(g34('理監事結婚協會可以包紅包嗎',stub('協會可以編交際費','婚喪喜慶的禮金可以列交際費。')))fail('理監事結婚協會可以包紅包嗎','答案有談婚喪喜慶時不該擋');
 const place=stub('開會地點不一定要在會址，但通知要寫明地點','法規沒有規定會議一定要在會址舉行。');
 for(const q of ['會員大會的場地要多大','開會場地要幾坪','會場坐不下怎麼辦','大會地點要能容納多少人','理事會的會場大小有規定嗎'])if(!BLOCK(g34(q,place)))fail(q,'答案沒談場地大小，應出選單或固定用語');
 for(const q of ['會員大會一定要在會址開嗎','會員大會的場地有規定嗎'])if(g34(q,place))fail(q,'不該擋');}
{const g=fs.readFileSync('./answer-guard.js','utf8');if(!/understandingGuard34\(q, a\); if \(u34\)/.test(g))fail('answer-guard.js','guard34 沒有接進把關鏈')}
if(bad)throw new Error('理解把關 1201 第26輪：'+bad+' 項未通過');
console.log('理解把關 1201 第26輪：全部通過');
