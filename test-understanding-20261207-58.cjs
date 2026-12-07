/* 理解把關 2026-12-07 第58輪：
   1.「改選的選票要保存多久才能銷毀」被選舉異議保全模組的「銷毀」搶答（先保留選舉資料）→ 模組：只問保存期限、沒有爭議證據時不接；「選舉的票」＝選票；ballotRetention 加「清掉」
   2.「協會解散後剩下的錢可以分給會員當紅包嗎」規則已答剩餘財產，卻被把關 34B（紅包）改成選單；「協會要解散，財產可以發紅包給會員嗎」被年終獎金搶答
      → answer-guard 34B：問剩餘財產當紅包分給會員、答案談剩餘財產時不擋；normalizeQuestionP0 把「解散＋剩餘＋紅包＋會員」轉成剩餘財產問句
   3.「我家旁邊的協會常常在晚上唱卡拉OK很吵」被當成團體名稱查名冊 → index.html specificName：我家／隔壁／旁邊／樓下開頭不是團體名稱；名冊退回加排除陳情詞
   4.「協會成立滿一年了，第一次大會要準備什麼」答成申請籌組文件 → patrol97：成立滿／成立後、第一次／年度大會不接
   5.「監事發現帳有問題，可以自己召開臨時會員大會嗎」只答糾正意見 → 監事帳目三條規則與 association-audit-borrowing：問自己召開大會時交給監事召集臨時大會答案
   6.「如果會員大會出席不夠，但是已經用通訊投票，結果算數嗎」答成改選當天人數不夠、再被條件句把關改成選單 → 兩條人數不足規則排除通訊／書面／LINE 投票；guard3：但書的表決方式出現在答案標題就不擋
   7.「協會想收新會員，但他住在高雄，可以嗎，入會費要一樣嗎」只答一半 → 拆題：「入會費要一樣嗎」有自己的主題，不是承接問法；外縣市規則認得縣市名；入會費規則加「相同嗎」
   8.「協會改選完要報縣府，另外銀行帳戶的負責人也要一起改嗎」出選單 → guard10：沒答到的一半補上前半時間點（改選完）找專門答案，兩件事分開答；報縣府那半要答案真的談到報縣府；
      拆題 tries 補前半時間點；改選後帳務期限規則排除銀行；arbiter：答案開頭「要。」算有回答要不要 */
const vm=require('vm'),fs=require('fs');
const r=require('./round-fixes.js');
const elect=require('./election-objection-preservation.js');
let bad=0;
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const T=q=>{const a=A(q);return (a&&a.title)||''};
const ER=q=>{const f=elect.route||elect;try{return typeof f==='function'?f(q):null}catch(e){return null}};

/* 1 選票保存期限 */
for(const q of ['改選的選票要保存多久才能銷毀','選票要留多久才可以丟掉','開完票的選票保管幾年','選舉的票什麼時候可以清掉','協會選票要保存多久','改選完的選票可以馬上銷毀嗎']){
  if(!/選票保存/.test(T(q)))fail(q,'應答選票保存期限，實際「'+T(q)+'」');
  const e=ER(q);if(e&&e.title)fail(q,'選舉異議模組不應接，實際「'+e.title+'」');}
{ const q='選舉的票數一樣怎麼辦';if(!/票數相同/.test(T(q)))fail(q,'對照：票數相同不受「選舉的票」正規化影響'); }

/* 2 剩餘財產當紅包 */
for(const q of ['協會解散後剩下的錢可以分給會員當紅包嗎','協會結束了，結餘可以分給會員當紅包嗎','協會要解散，財產可以發紅包給會員嗎','協會收掉了，剩下的存款可以發給會員當紅包嗎','協會解散，剩下的錢能不能分一分當紅包']){
  if(!/剩餘財產/.test(T(q)))fail(q,'應答剩餘財產，實際「'+T(q)+'」');}
{ const q='協會年終可以發紅包給會員嗎';if(!/年終獎金/.test(T(q)))fail(q,'對照：年終紅包仍答年終獎金'); }

/* 4 成立滿一年的第一次大會不是籌組文件 */
for(const q of ['協會成立滿一年了，第一次大會要準備什麼','協會成立快一年了，第一次會員大會要準備什麼','協會成立後第一次開大會要準備哪些','我們協會今年第一次開會員大會，要準備什麼東西','協會成立兩年了，每年的大會要準備什麼']){
  if(/籌組/.test(T(q)))fail(q,'不應答籌組文件，實際「'+T(q)+'」');}
{ const q='申請設立協會要準備什麼文件';if(!/申請籌組要附哪些文件/.test(T(q)))fail(q,'對照：申請設立仍答籌組文件'); }

/* 5 監事自己召開大會 */
for(const q of ['監事發現帳有問題，可以自己召開臨時會員大會嗎，還是要理事長同意','監事發現帳不對，可以直接召開會員大會嗎','監事覺得經費有問題，能不能自己召集臨時大會','監事發現收支怪怪的，可以自己開臨時會嗎還是要理事長同意','監事查帳有問題，監事可以自己召開大會嗎','監事發現財務不當，可以直接召集會員大會嗎']){
  if(!/監事可以不可以召開會員大會/.test(T(q)))fail(q,'應答監事召集臨時大會，實際「'+T(q)+'」');}
{ const q='監事發現帳目有問題怎麼辦';if(!/監事發現帳目有問題/.test(T(q)))fail(q,'對照：只問帳目有問題仍答糾正意見'); }
{ const q='監事發現帳目有問題，要先報縣府還是先開大會';if(!/監事發現帳目有問題/.test(T(q)))fail(q,'對照：先報縣府還是先開大會仍答糾正順序'); }

/* 6 人數不夠＋通訊投票 */
for(const q of ['如果會員大會出席不夠，但是已經用通訊投票，結果算數嗎','假如大會出席沒過半，但是用通訊表決，可以嗎','如果大會人數不夠，但是有人用通訊投票，這樣算嗎','如果開會人不夠，但是改成LINE群組投票，結果算數嗎','會員大會人數不夠，改用書面投票可以嗎']){
  if(!/(通訊|書面)/.test(T(q)))fail(q,'應答通訊／書面能不能取代開會，實際「'+T(q)+'」');}
{ const q='改選當天人數不夠怎麼辦';if(!/改選當天人數不夠/.test(T(q)))fail(q,'對照：改選當天人數不夠不受影響'); }
{ const q='理事會出席沒過半可以硬開嗎';if(!/不能硬開|過半/.test(T(q)))fail(q,'對照：沒過半硬開仍答不能'); }

/* 7 外縣市認得縣市名 */
for(const q of ['協會想收台北的會員，可以嗎','高雄的人可以加入我們協會嗎','住在台南的人可以加入協會嗎','我們協會可以收台中的會員嗎','協會想收新會員，但他住在高雄，可以嗎']){
  if(!/外縣市或外國籍的人能不能入會/.test(T(q)))fail(q,'應答外縣市入會，實際「'+T(q)+'」');}
{ const q='協會入會費要相同嗎';if(!/入會費/.test(T(q)))fail(q,'入會費要相同嗎應答入會費'); }

/* 8 改選後銀行負責人不是決算期限 */
for(const q of ['改選完銀行帳戶負責人要改嗎','協會改選後，銀行的負責人要換嗎','改選完理事長換人，銀行帳戶也要改嗎','改選完銀行帳戶負責人要不要改','新理事長上任，協會帳戶的印鑑要換嗎']){
  if(!/^要。/.test(T(q)))fail(q,'應答要到銀行變更，實際「'+T(q)+'」');}
{ const q='改選後帳要什麼時候做';if(!/改選後帳務處理/.test(T(q)))fail(q,'對照：改選後帳務期限不受影響'); }

/* 把關層 */
{ const win={keywordQuestions:()=>['協會解散後剩下的錢可以分給會員嗎','會員住院協會可以送慰問金嗎']};
  const ctx={window:win,document:{querySelector:()=>null,getElementById:()=>null},verifiedRoundAnswer:r.verifiedRoundAnswer,normalizeQuestion:r.normalizeQuestion,console};
  win.window=win;vm.createContext(ctx);
  vm.runInContext(fs.readFileSync('./answer-arbiter.js','utf8'),ctx);
  vm.runInContext(fs.readFileSync('./answer-guard.js','utf8'),ctx);
  const G34=win.__understandingGuard34,G3=win.__understandingGuard3,G10=win.__understandingGuard10,CP=win.__compound;
  /* 2 紅包把關 */
  for(const q of ['協會解散後剩下的錢可以分給會員當紅包嗎','協會解散，剩下的錢能不能分一分當紅包','解散以後帳戶的錢大家平分當紅包可以嗎','協會要解散，財產可以發紅包給會員嗎','協會結束了，結餘可以分給會員當紅包嗎']){
    const a=A(q);if(!a){fail(q,'規則層應有答案');continue}const g=G34(q,a);if(g)fail(q,'答案已談剩餘財產，紅包把關不應改成選單');}
  { const q='會員結婚協會可以包紅包嗎';const g=G34(q,{title:'理事長暫時不能視事',summary:'由副理事長代理。'});if(!g)fail(q,'對照：答案沒談紅包仍應出選單'); }
  /* 6 條件句：通訊投票 */
  for(const q of ['如果會員大會出席不夠，但是已經用通訊投票，結果算數嗎','如果大會人數不夠，但是有人用通訊投票，這樣算嗎','如果開會人不夠，但是改成LINE群組投票，結果算數嗎','假如大會出席沒過半，但是用通訊表決，可以嗎','如果理事會人數不夠，但是大家用LINE投票，有效嗎']){
    const a=A(q);if(!a){fail(q,'規則層應有答案');continue}const g=G3(q,a);if(g)fail(q,'條件句把關不應擋通訊表決答案，實際「'+g.title+'」');}
  /* 7 拆題：入會費要一樣嗎是第二個問題 */
  for(const q of ['協會想收新會員，但他住在高雄，可以嗎，入會費要一樣嗎','協會想收台北的會員，可以嗎，入會費要一樣嗎','住在台南的人可以加入我們協會嗎，入會費要相同嗎']){
    const a=A(q);if(!a){fail(q,'規則層應有答案');continue}const g=CP(q,a);
    if(!g||!/兩件事/.test(g.title)||!/外縣市/.test(g.summary)||!/入會費/.test(g.summary))fail(q,'應分開回答外縣市入會和入會費，實際「'+(g&&g.title)+'」');}
  { const q='理事會可以用視訊開嗎，監事會也一樣嗎';const a=A(q);const g=a&&CP(q,a);if(g&&/兩件事/.test(g.title)&&/入會費/.test(g.summary))fail(q,'對照：承接問法不受影響'); }
  /* 8 另外＋銀行 */
  for(const q of ['協會改選完要報縣府，另外銀行帳戶的負責人也要一起改嗎','協會改選完要報縣府，另外銀行印鑑也要換嗎']){
    const a=A(q);if(!a){fail(q,'規則層應有答案');continue}const g=G10(q,a);
    if(!g||!/兩件事/.test(g.title)||!/30/.test(g.summary)||!/銀行/.test(g.summary))fail(q,'應分開回答報縣府和銀行變更，實際「'+(g&&g.title)+'」');}
  { const q='改選完要報什麼，還有銀行帳戶負責人要不要改';const a=A(q);const g=CP(q,a);if(!g||!/兩件事/.test(g.title)||!/銀行/.test(g.summary))fail(q,'拆題應補前半時間點找到銀行答案，實際「'+(g&&g.title)+'」'); }
}
if(bad){console.log('失敗 '+bad);throw new Error('test-understanding-20261207-58 失敗 '+bad)}
console.log('test-understanding-20261207-58 全部通過');
