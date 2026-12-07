/* 理解把關 2026-12-07 第59輪：
   1.「理事開會不能來，可以叫他太太代替嗎」答成親屬可以同時當理監事 → patrol13 親屬規則排除代替／代我／不能來；理監事代理出席規則認得「替他、代我」；
      「監事會請他兒子代為出席」被委託非會員（會員大會）答案搶 → 該規則排除理事會、監事會
   2.「新接的總幹事，前任理事長不肯交出帳本印章」答成卸任理事長可以當總幹事 → cross1202r49 排除交接、移交、不肯交；staff-records-handover、financial-handover 遇前任理事長拒不移交不接
   3.「預算沒過，但活動已經辦了，錢可以先付嗎」答成沒有收入也要報財報 → 該規則的「沒…活動」不可跨標點、排除預算沒過；核銷退件、補助退件兩條規則排除「預算不通過」
   4.「理事長可以請假多久，期間誰代理」被 representative-proxy-cap 當成理監事委託出席 → 問理事長由誰代理時不接
   5.「大會紀錄要報縣府，還有新的理監事名冊也要嗎」只答紀錄 → 名冊規則：同問紀錄時改用「改選後報縣府期限」（紀錄＋名冊）；minutes-finance 遇理監事名冊不接；guard10 名冊算答到
   6.「公會會員是公司…會員代表也要換嗎，要報縣府嗎」只答一半 → fileHalf55 認得後半「要報縣府嗎」
   7.「…可以嗎？開會可以一起開嗎」只答兼任 → jointHalf59：後半問合併開會、答案沒談 → 明講沒把握；整句只問合併開會而答案沒談 → 選單 */
const vm=require('vm'),fs=require('fs');
const r=require('./round-fixes.js');
const mf=require('./association-minutes-finance.js');
const srh=require('./staff-records-handover.js');
const fh=require('./financial-handover.js');
let bad=0;
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const T=q=>{const a=A(q);return (a&&a.title)||''};

/* 1 理監事叫家人代替出席 */
for(const q of ['理事開會不能來，可以叫他太太代替嗎','理事開會沒空，可以叫他老婆去代替嗎','監事不能來開監事會，可以請他兒子代為出席嗎','理事生病了，叫他先生來替他開理事會可以嗎','理事出國，可以讓他太太代替出席理事會投票嗎','理事會那天我不能去，可以叫我女兒代我去嗎']){
  if(!/(理事、監事不能|理事、監事不能請人代理)/.test(T(q)))fail(q,'應答理監事要親自出席，實際「'+T(q)+'」');}
for(const q of ['理事長的太太可以當監事嗎','理事長的兒子可以當理事嗎','夫妻可以同時當理事嗎']){
  if(!/親屬可以同時當理事或監事/.test(T(q)))fail(q,'對照：親屬當理監事仍答親屬可以，實際「'+T(q)+'」');}
{ const q='會員大會可以叫我太太代我出席嗎';if(!/會員大會/.test(T(q)))fail(q,'對照：會員大會仍答書面委託會員，實際「'+T(q)+'」'); }

/* 2 前任理事長不移交 */
for(const q of ['我是新接的總幹事，前任什麼都沒交接，帳本印章都在前任理事長手上，他不肯交出來，我該怎麼辦','前任理事長不肯交出印章怎麼辦','剛接任的總幹事，舊理事長把帳本扣著不給，怎麼辦','上一任理事長不把會的東西交出來怎麼辦','剛接總幹事，前任理事長把印章扣著不給']){
  if(!/(前任理事長不移交|前任理事長不交)/.test(T(q)))fail(q,'應答前任理事長不移交，實際「'+T(q)+'」');
  if(srh.route(q))fail(q,'staff-records-handover 不應接');
  if(fh.route(q))fail(q,'financial-handover 不應接');}
{ const q='卸任理事長可以當總幹事嗎';if(!/卸任的理事長可以當總幹事/.test(T(q)))fail(q,'對照：卸任理事長當總幹事不受影響'); }

/* 3 預算沒過 */
for(const q of ['我們今年預算沒過，但活動已經辦了，錢可以先付嗎','預算不通過但是活動辦完了可以核銷嗎','預算沒通過，活動經費怎麼辦','今年預算沒過可是活動都辦了','預算未通過但錢已經花了怎麼辦']){
  if(/(沒有收入|核銷被退件|補助申請被退件)/.test(T(q)))fail(q,'不應答沒有收入／核銷退件／補助退件，實際「'+T(q)+'」');}
{ const q='今年沒有收入也要報財報嗎';if(!/沒有收入也要報財務報表/.test(T(q)))fail(q,'對照：沒有收入仍答要報'); }
{ const q='補助核銷沒通過怎麼辦';if(!/核銷被退件/.test(T(q)))fail(q,'對照：核銷沒通過仍答退件'); }
{ const q='補助申請沒通過怎麼辦';if(!/補助申請被退件/.test(T(q)))fail(q,'對照：補助沒通過仍答退件'); }

/* 5 紀錄＋理監事名冊 */
for(const q of ['會員大會開完了，紀錄要報縣府，還有新的理監事名冊也要嗎','改選完大會紀錄要報縣府，新的理監事名冊也要嗎','會員大會結束後，紀錄跟新任理監事名冊都要報嗎','選完理監事，大會紀錄和當選名冊要多久內報縣府','大會開完紀錄要送縣府，新任理監事名冊也要送嗎']){
  if(!/改選後報縣府期限/.test(T(q)))fail(q,'應答改選後報縣府（紀錄＋名冊），實際「'+T(q)+'」');
  if(mf.route(q))fail(q,'minutes-finance 不應接');}
{ const q='理監事名冊要報縣府嗎';if(!/理監事或負責人名冊要報縣府嗎/.test(T(q)))fail(q,'對照：只問名冊仍答名冊'); }
for(const q of ['開會可以一起開嗎','要報縣府嗎','會員大會要不要通知里長']){
  if(/理監事或負責人名冊/.test(T(q)))fail(q,'名冊規則不可無條件回傳（大括號回歸檢查），實際「'+T(q)+'」');}

/* 把關層 */
{ const win={keywordQuestions:()=>['理事會跟監事會可以一起開嗎','協會跟合作社的理事長可以同一人嗎','會員大會怎麼開']};
  const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,console};
  win.window=win;vm.createContext(ctx);
  vm.runInContext(fs.readFileSync('./answer-arbiter.js','utf8'),ctx);
  vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
  const J=win.__jointHalf59,G10=win.__understandingGuard10;
  const coop={title:'協會理監事兼合作社理監事：人民團體法沒有禁止',summary:'人民團體法沒有規定協會的理事、監事不能兼任其他團體的職務。'};
  for(const q of ['協會跟合作社理事長是同一人，可以嗎？開會可以一起開嗎','協會跟合作社的理事長是同一人可以嗎，理事會可以合併開嗎','協會跟合作社理事長同一個人可以嗎，大會可以同一天開嗎','協會理事長兼合作社理事主席可以嗎，兩邊可以聯合開會嗎','協會跟合作社理事長是同一人行不行，會議能不能一起開']){
    const g=J(q,coop);if(!g||!(/沒有把握/.test(g.summary)||/您是不是要問|難倒小屏/.test(g.title)))fail(q,'後半問合併開會應明講沒把握或出選單，實際「'+(g&&g.title)+'」');}
  for(const q of ['協會跟合作社的理事長是同一個人，理事會可以一起開嗎','協會的理事長兼合作社理事主席，兩邊大會可以同一天開嗎','協會和社區發展協會的大會可以合併開嗎']){
    const g=J(q,coop);if(!g||!/您是不是要問|難倒小屏/.test(g.title))fail(q,'只問合併開會而答案沒談應出選單或固定用語，實際「'+(g&&g.title)+'」');}
  { const q='理事會跟監事會可以一起開嗎';const g=J(q,{title:'理事會和監事會可以一起開聯席會議',summary:'可以開理監事聯席會議。'});if(g)fail(q,'對照：答案談到聯席不擋'); }
  { const q='會員大會跟理事會可以同一天開嗎';const g=J(q,{title:'會員大會和理事會可以同一天開',summary:'可以同一天開，通知期限各自做到。'});if(g)fail(q,'對照：答案談到同一天開不擋'); }
  /* splitAsk：「什麼都沒交接」不是問句 */
  { const SP=win.__splitAsk;for(const q of ['我是新接的總幹事，前任什麼都沒交接，帳本印章都在前任理事長手上，他不肯交出來，我該怎麼辦','我剛接理事長，前任什麼都沒留，印章也不給，怎麼辦','新任理事長上任，誰都不肯交帳本，要怎麼處理']){
      const p=SP(q);if(p&&p.length>1)fail(q,'不應拆成多個問句，實際 '+JSON.stringify(p));} }
  /* guard10：名冊算答到 */
  { const q='會員大會開完了，紀錄要報縣府，還有新的理監事名冊也要嗎';const a=A(q);const g=a&&G10(q,a);if(g)fail(q,'答案已談紀錄與名冊，guard10 不應出選單，實際「'+g.title+'」'); }
}
if(bad){console.log('失敗 '+bad);throw new Error('test-understanding-20261207-59 失敗 '+bad)}
console.log('test-understanding-20261207-59 全部通過');
