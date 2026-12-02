/* 理解把關 2026-12-02 第48輪：
   1.「理監事選舉的選票要保存多久」被「監事」帶去監事會召集人、網站又配成改選時間 → normalizeQuestionU48 改寫成「選票要保存多久」
   2.「社區活動中心借給別人辦喜宴，協會可以收錢嗎」被改寫成「協會的錢可以借給別人嗎」→ 借的是場地，不改寫
   3.「社區發展協會跟農會合辦活動，經費可以由協會出嗎」配成理事長兼任其他團體 → chairOtherGroupPosition 遇合辦讓出
   4.「會員大會手冊要印多少本才夠」配成開大會前的準備 → 該規則排除印幾本；answer-guard DETAILS5 問份數而答案沒談份數 → 選單
   5.「理事長說今年改選要用電子投票」「改選時理事長可以當選務主任嗎」被 chair-candid-questions 當成理事長換人流程 → 讓出
   6.「候選人還沒繳會費可以參選嗎」被欠費停權模組搶答 → 讓出給「理事、監事欠會費還能不能當」；「沒繳會費的人可以當候選人嗎」改寫
   7.「協會解散後會員名冊要交給誰」被名冊公開模組搶答 → 讓出給解散名冊答案
   8.「協會的理事長可以出來選村長嗎」配成村長能不能當理事長（方向相反）→ villageChiefAsChair 讓出；answer-guard 參選公職沒談到 → 選單
   9.「發起人要幾個，章程要自己寫還是有範本」只答一半 → 章程範本規則讓出、answer-guard 二選一也算問句、知識庫答案補另一半 */
const r=require('./round-fixes.js');
const cc=require('./chair-candid-questions.js');
const dv=require('./association-dues-voting-status.js');
const md=require('./meeting-data-sharing.js');
const cp=require('child_process');
let bad=0;
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title||''))fail(q,'不應為「'+a.title+'」')};

/* 0 answer-guard.js 語法 */
try{cp.execFileSync(process.execPath,['--check','answer-guard.js'],{stdio:'pipe'})}catch(e){fail('answer-guard.js','語法錯誤')}
const ag=require('fs').readFileSync('answer-guard.js','utf8');
if(!/理解把關第48輪：問手冊、議程、資料要印幾本/.test(ag)||!/理解把關第48輪：理事、監事、總幹事要參選村里長/.test(ag))fail('answer-guard.js','缺第48輪 DETAILS5 把關');

/* 1 選票保存 */
for(const q of ['理監事選舉的選票要保存多久','改選完選票可以丟掉了嗎','選舉票要留幾年','投完票的選票要保管多久','監事改選的選票要放多久'])titleHas(q,'選票保存');
titleNot('選票上要蓋協會的章嗎','選票保存');   // 對照

/* 2 活動中心借人收錢：不是借錢 */
for(const q of ['社區活動中心借給別人辦喜宴 協會可以收錢嗎','活動中心借給外面的人用可以收場地費嗎','社區的場地借人辦桌可以收費嗎','社區協會的桌椅借給村民可以收錢嗎','社區發展協會的活動中心出租給別人收錢可以嗎'])titleNot(q,'協會的錢可不可以借給');
titleHas('社區協會的錢可以借給理事長嗎','協會的錢可不可以借給');   // 對照

/* 3 合辦不是兼任 */
for(const q of ['社區發展協會跟農會合辦活動 經費可以由協會出嗎 要開理事會嗎','社區發展協會想跟學校合辦活動 經費可以由協會出嗎','協會與宮廟共同舉辦活動協會可以出錢嗎','我們協會想跟別的協會一起辦活動 要開理事會嗎','社區協會和老人會聯合辦活動 錢誰出'])titleNot(q,'同時擔任其他團體');
titleHas('理事長可以兼任其他協會的理事嗎','同時擔任其他團體');   // 對照

/* 4 手冊印幾本 */
for(const q of ['會員大會手冊要印多少本才夠','大會手冊要印幾份','會員大會的手冊印多少本比較好','大會議程要印多少份','開大會的手冊要印幾本'])titleNot(q,'開會員大會前的準備');
titleHas('會員大會手冊要準備什麼','開會員大會前的準備');   // 對照

/* 5 電子投票、選務不是理事長換人流程 */
for(const q of ['理事長說今年改選要用電子投票 會員大會可以用嗎','改選時理事長可以當選務主任嗎','今年理事長改選想用電子選票可以嗎','理事長改選的監票人誰當','理事長改選可以當唱票員嗎'])if(cc.route(q))fail(q,'chair-candid route 不應接手');
if(!cc.route('理事長任期到了要怎麼改選'))fail('理事長任期到了要怎麼改選','chair-candid route 應接手（對照）');
titleHas('理事長換人的時候可以用網路投票嗎','電子投票');
titleHas('理事長說今年改選要用電子投票 會員大會可以用嗎','電子投票');

/* 6 欠會費參選 */
for(const q of ['協會想辦理監事改選，但是有幾個候選人還沒繳會費，可以參選嗎','欠會費的會員可以登記參選理事嗎','改選時欠繳會費的會員可以被選為監事嗎','沒繳會費的人可以當候選人嗎','會費沒繳可以參選理事長嗎']){if(dv.route(q))fail(q,'欠費停權模組不應接手');titleHas(q,'欠會費還能不能當')}
if(!dv.route('欠繳會費的會員改選時可以投票嗎'))fail('欠繳會費的會員改選時可以投票嗎','欠費停權模組應接手（對照）');

/* 7 解散名冊 */
for(const q of ['協會解散後 會員名冊要交給誰','協會解散了會員名冊要繳回縣府嗎','解散的時候名冊要交出去嗎','社團解散後名冊要移交給誰','協會解散後會員名冊要交給縣府嗎'])if(md.route(q))fail(q,'名冊公開模組不應接手');
if(!md.route('協會的會員名冊可以公開在網站嗎'))fail('協會的會員名冊可以公開在網站嗎','名冊公開模組應接手（對照）');

/* 8 理事長參選公職（方向相反） */
for(const q of ['協會的理事長可以出來選村長嗎','理事想參選里長可以嗎','監事要出來選議員有影響嗎','理事長登記參選鎮長要先辭理事長嗎','總幹事要選鄉民代表要辭職嗎'])titleNot(q,'可以當協會的理事長或理監事');
titleHas('村長可以當協會理事長嗎','村長可以當協會的理事長或理監事');   // 對照

/* 9 發起人＋章程範本：規則層不再整句只答章程 */
for(const q of ['我們想成立協會，發起人要幾個，那章程要自己寫還是有範本','想組協會，要幾個發起人，章程誰寫'])titleNot(q,'章程可以不照縣府範本|章程草案：由發起人備妥');
if(r.normalizeQuestion('想組協會，要幾個發起人，章程誰寫')==='章程由誰訂定')fail('想組協會，要幾個發起人，章程誰寫','不應整句改寫成章程由誰訂定');
titleHas('章程要自己寫還是有範本','章程可以不照縣府範本');   // 對照

if(bad){console.log('失敗',bad);throw new Error('test-understanding-20261202-48 失敗 '+bad)}
console.log('test-understanding-20261202-48 全部通過');
