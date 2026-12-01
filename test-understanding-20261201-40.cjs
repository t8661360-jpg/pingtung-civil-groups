/* 理解把關 2026-12-01 第40輪：
   1.「阮協會的名想欲改一下 愛按怎」原本難倒小屏：「協會的名」＝協會名稱（normalizeQuestionU38 補「稱」，不動名冊、名額）
   2.「我剛接理事長，前任一直不把帳本跟資料交出來」原本難倒小屏：「不把…交出來」＝不移交；新理事長報異動模組遇到不交時讓出
   3.「理事任期還沒到想提前改選，可以嗎？要報縣府嗎」原本配「改選後忘了報縣府」（「任期還沒到」的「還沒」被當成沒報）
   4.「合作社理事主席可以兼協會的總幹事嗎，薪水怎麼算」只答兼任：網站層 answer-guard 明講薪水那一半沒把握（本檔只測規則層） */
const r=require('./round-fixes.js');
const chair=require('./association-chair-filing.js');
let bad=0;
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+no+'」，實際「'+a.title+'」')};

/* 1 協會的名＝名稱 */
for(const q of ['阮協會的名想欲改一下 愛按怎','我們協會的名想要換掉','阮社團的名欲改','協會的名想改一下要怎麼辦','我們學會的名要改要怎麼辦'])titleHas(q,'改名|名稱可以改');
for(const q of ['協會的名冊要改','協會的名額有限制嗎','協會的名義可以借別人用嗎'])if(/名稱/.test(r.normalizeQuestion(q)))fail(q,'不該補成名稱：'+r.normalizeQuestion(q));

/* 2 前任不把東西交出來＝不移交 */
for(const q of ['我剛接理事長，前任一直不把帳本跟資料交出來怎麼辦','舊理事長不願意把印章還給我們','上一屆理事長不把資料交給新任','卸任會長不把會議紀錄交出來怎麼辦','前任理事長不肯把立案證書交出來'])titleHas(q,'不移交|不交存摺');
if(typeof chair==='function'){
 if(chair('上一屆理事長不把資料交給新任'))fail('上一屆理事長不把資料交給新任','新理事長報異動模組應讓出');
 if(!chair('新任理事長選出來要報什麼資料'))fail('新任理事長選出來要報什麼資料','對照：新理事長報異動仍應回答');
}

/* 3 提前改選不是改選後忘了報 */
for(const q of ['理事任期還沒到但大家想提前改選，可以嗎？要報縣府嗎','可以提早改選嗎？要不要報縣府','任期還沒到想先改選要報縣府嗎','我們想提前改選理監事可以嗎','任期未到想提早選舉要報備嗎']){titleNot(q,'改選後忘了報縣府');titleHas(q,'提前改選')}
for(const q of ['改選完還沒報縣府怎麼辦','改選後忘了報備會怎樣','選完拖了兩個月還沒報縣府'])titleHas(q,'改選後忘了報縣府');   // 對照

if(bad){console.log('第40輪理解把關失敗',bad);throw new Error('test-understanding-20261201-40 失敗 '+bad)}
console.log('第40輪理解把關通過');
