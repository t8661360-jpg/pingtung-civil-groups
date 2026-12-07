/* 理解把關 2026-12-07 第54輪：
   1.「監事會只有一個監事來，可以開嗎」被答成「監事至少要三人」／「監事會可以自行召開」→ 出席人數過半數才能開
   2.「會員大會延期，但是理事任期已經到了，可以延任嗎」被答成會議改期 → 改選延期（最長三個月）
   3.「表決一定要無記名嗎 舉手可以嗎」被答成決議門檻 → 表決方式
   4.「別的團體可以當我們協會的會員嗎」難倒小屏 → 機關、學校或團體可以入會嗎
   5.「理事長要跟廠商簽約，是用他自己名字還是協會名字」被答成租約利益迴避 → 理事長代表協會簽約
      反向：「理事長把自己的場地租給協會可以投票嗎」被答成協會財產出租 → 租約利益迴避
   6.「協會和合作社都要開大會，可以同一天合併開嗎」選單 → 同日分兩場（joint-calendar 模組，瀏覽器由 site-smoke 驗證）
   7.「團體會員換了代表，要重新入會嗎，要繳入會費嗎」被答成票數／入會流程 → 團體會員的代表可以換人嗎
   8.「我們協會在籌備，發起人要幾個，籌備會要開幾次」只答一半 → answer-guard 不看背景句判斷另一半（瀏覽器由 site-smoke 驗證）
      「協會籌備中，發起人要幾個，成立大會要報縣府嗎」被答成決議門檻 */
const r=require('./round-fixes.js');
const AR=require('./association-resolution-conflict.js');
const JC=(()=>{try{return require('./joint-calendar-separate-assemblies.js')}catch(e){return null}})();
const cp=require('child_process');
const fs=require('fs');
let bad=0;
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不應為「'+no+'」，實際「'+a.title+'」')};

for(const f of ['answer-guard.js','association-resolution-conflict.js','joint-calendar-separate-assemblies.js'])try{cp.execFileSync(process.execPath,['--check',f],{stdio:'pipe'})}catch(e){fail('語法',f+' 語法錯誤')}

/* 1 開會只有一、兩個人來 */
for(const q of ['監事會只有一個監事來可以開嗎','監事會只有兩個人到場能開嗎','理監事會只有四個人出席，可以開嗎','監事開會只有召集人一個人來，算數嗎','理事開會只剩兩個人來，可以開嗎','監事會只有一個監事來，可以開嗎，如果是常務監事呢'])titleHas(q,'過半數出席');
titleHas('監事會可以自己開嗎','監事會可以自行召開');   // 對照
titleNot('監事只有兩個人可以嗎','過半數出席');   // 對照：問名額
titleNot('如果是常務監事可以開嗎','監事會可以自行召開');

/* 2 大會延期但任期已到 */
for(const q of ['如果會員大會延期，但是理事任期已經到了，可以延任嗎','會員大會延期，可是理事任期已經到了，可以延任嗎','理事任期到了可以延任嗎'])titleHas(q,'延 3 個月|延長');
for(const q of ['任期已經屆滿了，大會延後，理事可以延任嗎','大會改期了，理監事可以延長任期嗎','大會延後，任期到了的理事可以繼續做嗎'])titleNot(q,'會議可不可以改期');
titleHas('會員大會可以改期嗎','會議可不可以改期');   // 對照

/* 3 無記名表決 */
for(const q of ['表決一定要無記名嗎 舉手可以嗎','表決要用無記名投票嗎','表決一定要無記名嗎','議案表決可以不用無記名嗎','表決是不是都要無記名','無記名表決是必要的嗎'])titleHas(q,'表決方式不一定要舉手');
titleHas('理事會表決可以無記名嗎','理事會決議表決方式');   // 對照
titleHas('選舉要無記名嗎','無記名投票');   // 對照

/* 4 團體當我們協會的會員 */
for(const q of ['別的團體可以當我們協會的會員嗎','學校可以當我們學會的會員嗎','其他協會可以當本會的會員嗎','另一個協會可以當我們的會員嗎','單位可以當我們協會的正式會員嗎'])titleHas(q,'團體可以入會嗎');

/* 5 理事長用誰的名義簽約／理事長的場地租給協會 */
const route=q=>AR.route(String(q));
for(const q of ['理事長要跟廠商簽約 是用他自己名字還是協會名字','協會跟廠商簽約要用理事長自己的名義嗎','理事長跟廠商簽合約，可以用自己名字簽嗎','協會租場地，理事長要用自己名義簽約還是協會名義','理事長代表協會跟廠商簽約是寫自己的名字嗎']){const x=route(q);if(x)fail(q,'不應由租約迴避模組接手，實際「'+x.title+'」')}
titleHas('理事長要跟廠商簽約 是用他自己名字還是協會名字','代表協會簽約');
for(const q of ['理事長要把自己的場地租給協會，他可以投票嗎','理事要把自己的房子租給協會，表決時要迴避嗎','會員要把自己的店面租給協會當會址，他能投票嗎']){const x=route(q);if(!x||!/租場地/.test(x.title))fail(q,'應由租約迴避模組接手，實際「'+(x&&x.title)+'」');titleNot(q,'財產可以借給或租給別人')}
titleHas('協會的場地可以租給別人嗎','財產可以借給或租給別人');   // 對照

/* 6 協會和合作社同一天開大會 */
if(JC&&typeof JC.route==='function'){
 for(const q of ['協會和合作社都要開大會，可以同一天合併開嗎','我們協會跟合作社都要開大會，可以一起開嗎','協會和合作社各自要開大會，可以同一天嗎','協會跟合作社兩邊都要開大會，能同一天開嗎','合作社和協會都要開大會，可不可以同日']){const x=JC.route(q);if(!x||!/同日分兩場/.test(x.title))fail(q,'應答同日分兩場，實際「'+(x&&x.title)+'」')}
}else if(!/都要\|各自\|各要\|兩邊都/.test(fs.readFileSync('joint-calendar-separate-assemblies.js','utf8')))fail('joint-calendar','缺少「都要開大會」觸發詞');
for(const q of ['協會和合作社都要開大會，可以同一天合併開嗎','協會跟合作社兩邊都要開大會，能同一天開嗎'])titleNot(q,'協會不會自動變成合作社');
titleHas('協會可以兼辦合作社嗎','不同的組織');   // 對照

/* 7 團體會員換代表 */
for(const q of ['我們有一個團體會員換了代表，要重新入會嗎，要繳入會費嗎','會員單位換了代表要再繳入會費嗎','團體會員代表換人了，要重新申請入會嗎','團體會員改派代表，要重新入會嗎','團體會員的代表更換了，要繳入會費嗎','會員單位換了代表，要重新入會嗎'])titleHas(q,'團體會員的代表可以換人嗎');
titleHas('退會後可以重新入會嗎','再入會');   // 對照
titleHas('新會員入會要繳什麼','入會常見要填申請書');   // 對照

/* 8 發起人＋成立大會 */
titleNot('協會籌備中，發起人要幾個，成立大會要報縣府嗎','通過門檻');
titleHas('理事會要幾個人同意才通過','決議門檻');   // 對照
const g=fs.readFileSync('answer-guard.js','utf8');
if(!/coversQ\(K, A \? parts\[1\]\.ask : parts\[0\]\.ask\)/.test(g)||!/coversQ\(k, A \? parts\[1\]\.ask : parts\[0\]\.ask\)/.test(g))fail('answer-guard','qtyMiss48 應同時用不含背景句的問句判斷');

if(bad){console.log('失敗',bad);throw new Error('test-understanding-20261207-54 失敗 '+bad)}
console.log('test-understanding-20261207-54 全部通過');
