/* 理解把關 2026-12-07 第53輪：
   1.「理事長過世了，但是副理事長也辭職了，要怎麼辦」被答成理事長請辭程序 → 理事長出缺、副理事長也不能代理，誰來召開理事會
   2.「協會的印章跟合作社的印章可以用同一個嗎」被答成「協會和合作社是不同的組織」→ 不硬答
   3.「大會紀錄送縣府，可是有些理事沒簽名可以嗎」被答成大會紀錄30日報備（只答一半）→ 會議紀錄要不要簽名
   4.「選票上要不要印候選人照片」被答成選票三種格式、候選人要不要登記、選票保存 → 不硬答
   5.「想把協會改名字，也想修改宗旨，要怎麼辦」只答宗旨 → 拆成兩個問句（answer-guard splitAsk，瀏覽器由 site-smoke 驗證） */
const r=require('./round-fixes.js');
const fs=require('fs');
const cp=require('child_process');
let bad=0;
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不應為「'+no+'」，實際「'+a.title+'」')};
const none=q=>{const a=A(q);if(a&&a.title&&!/難倒小屏/.test(a.title))fail(q,'不應硬答，實際「'+a.title+'」')};

for(const f of ['answer-guard.js','association-minutes-finance.js'])try{cp.execFileSync(process.execPath,['--check',f],{stdio:'pipe'})}catch(e){fail('語法',f+' 語法錯誤')}

/* 1 理事長出缺＋副理事長也辭職 */
for(const q of ['如果理事長過世了，但是副理事長也辭職了，要怎麼辦','理事長往生，副會長也辭掉了，現在誰來處理','理事長請辭，副理事長也不做了，誰來召開理事會','理事長過世，副理事長也出缺，要怎麼處理','理事長走了，副理事長又辭職，誰來主持會務','理事長辭職了，副理事長也請辭，要怎麼辦'])titleHas(q,'副理事長也不代理');
titleNot('理事長過世了怎麼辦','副理事長也不代理');   // 對照
titleHas('理事長說他不幹了 這樣要怎麼辦','理事長請辭');   // 對照
titleNot('理事長生病住院，副理事長也辭職了，怎麼辦','副理事長也不代理');   // 對照：生病不是出缺

/* 2 協會和合作社共用印章 */
for(const q of ['協會的印章跟合作社的印章可以用同一個嗎','合作社跟協會可以用同一顆印章嗎','社區發展協會的大印可以借合作社用嗎','協會跟合作社的圖記可以共用嗎','合作社可以用協會的印信嗎','協會和合作社能不能刻同一個印鑑'])none(q);
titleHas('協會可以兼辦合作社嗎','不同的組織');   // 對照

/* 3 紀錄有人沒簽名 */
for(const q of ['會員大會開完了，紀錄要送縣府，可是有些理事沒簽名可以嗎','大會紀錄有兩個理事忘了簽名，這樣送縣府可以嗎','理事會紀錄有人漏蓋章可以嗎','會議紀錄主席不肯簽名怎麼辦','會議紀錄理事長拒絕簽名可以嗎','開完大會，紀錄有人沒簽章，還能報縣府嗎'])titleHas(q,'要不要簽名');
titleHas('會議紀錄要寫什麼','必載三項');   // 對照
titleHas('開完會員大會要報縣府嗎','30.{0,4}(內|天內)');   // 對照
titleHas('上次會議紀錄要主席看過嗎','宣讀或確認');   // 對照

/* 4 選票印照片、政見 */
for(const q of ['改選的選票上要不要印候選人照片','選票上候選人要不要放大頭照','選票上面可以放候選人的相片嗎','選票印候選人學經歷可以嗎','選票可以印候選人的政見嗎','選舉票要不要附候選人簡歷'])none(q);
titleHas('選票怎麼印','三種格式');   // 對照
titleHas('選票要放多久','選票保存');   // 對照
titleHas('候選人要不要先登記','不一定要先登記');   // 對照

/* 5 改名＋宗旨：拆成的兩個問句各自有答案 */
if(r.normalizeQuestion('我們想把協會改名字，也想修改宗旨，要怎麼辦')!=='協會改名要怎麼辦，協會修改宗旨要怎麼辦')fail('改名宗旨','normalizeQuestion 應拆成兩個問句');
titleHas('我們想把協會改名字要怎麼辦','協會改名');
titleHas('協會修改宗旨要怎麼辦','改宗旨');
if(!/m53/.test(fs.readFileSync('answer-guard.js','utf8')))fail('answer-guard','splitAsk 應處理共用「要怎麼辦」的兩件事');

if(bad){console.log('失敗',bad);throw new Error('test-understanding-20261207-53 失敗 '+bad)}
console.log('test-understanding-20261207-53 全部通過');
