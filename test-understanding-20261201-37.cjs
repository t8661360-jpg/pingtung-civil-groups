/* 理解把關 2026-12-01 第37輪：
   1.「理事長可以兼總幹事嗎，總幹事可以領薪水嗎」原本只答兼任（交叉巡檢規則 cross-1128r29 把整句接走，且 cross 答案不再經過一句兩問把關）：
      薪水是另一句、在問總幹事本身時，該規則讓出，交給兩件事分開回答
   2.「社區發展協會要改選，合作社也要開社員大會，可以同一天開嗎」原本配「合作社每年至少要開一次社員大會」：coopBasics 排除兩種團體同一天、一起開；answer-guard 第42輪把關
   3.「如果理事長出國，但是要開理事會，誰來主持」原本出選單：understandingGuard3 只拿「誰來主持」四個字比對答案；最後一句是「誰主持／誰召集」而答案標題在講該職務不能出席誰代理時不擋（在 answer-guard.js，以瀏覽器測試驗證） */
const r=require('./round-fixes.js');
let bad=0;
const N=q=>r.normalizeQuestion(q);
const A=q=>r.verifiedRoundAnswer(N(q),{});
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const titleHas=(q,want)=>{const a=A(q);if(!a||!new RegExp(want).test(a.title))fail(q,'應為「'+want+'」，實際「'+(a&&a.title)+'」')};
const titleNot=(q,no)=>{const a=A(q);if(a&&new RegExp(no).test(a.title))fail(q,'不該是「'+no+'」，實際「'+a.title+'」')};
const notCross=q=>{const a=A(q);if(a&&a.questionState&&a.questionState.focus==='cross-1128r29')fail(q,'不該由 cross-1128r29 整句接走')};

/* 1 兼任＋總幹事本身的薪水：分兩件事 */
for(const q of ['理事長可以兼總幹事嗎，總幹事可以領薪水嗎','理事可以兼任秘書長嗎？秘書長可以支薪嗎','監事能不能兼總幹事，總幹事有薪水嗎','理事長可以兼當總幹事嗎？那總幹事可以領薪水嗎','理事兼總幹事可以嗎，總幹事的薪水誰決定'])notCross(q);
for(const q of ['理事長兼總幹事可以領薪水嗎','理事長兼任總幹事並領薪水可以嗎'])titleHas(q,'不能兼任總幹事');
for(const q of ['總幹事可以領薪水嗎','總幹事可以支薪嗎'])titleHas(q,'可以領薪水');
titleHas('理事長可以兼總幹事嗎','不能兼任總幹事');

/* 2 協會和合作社的會同一天開：不配合作社開會頻率 */
for(const q of ['社區發展協會要改選，合作社也要開社員大會，可以同一天開嗎','協會改選跟合作社社員大會同一天辦可以嗎','社區發展協會的會員大會跟合作社社員大會可以接著開嗎','協會和合作社的大會可以合併開嗎','公會跟合作社可以同一場開大會嗎'])titleNot(q,'合作社每年至少要開一次社員大會');
for(const q of ['合作社每年要開幾次社員大會','合作社社員大會要多久前通知'])titleHas(q,'合作社');
titleHas('合作社每年要開幾次社員大會','每年至少要開一次社員大會');

/* 3 理事長不在誰主持（規則層原本就對，網站把關修在 answer-guard） */
for(const q of ['如果理事長出國，但是要開理事會，誰來主持','假如理事長住院，但是理事會一定要開，誰主持','雖然理事長請假，但是理事會照開，誰來主持','理事會開會理事長不能出席誰主持'])titleHas(q,'理事長不能出席或不能主持會議');

if(bad)throw new Error(bad+' 題不符');
console.log('test-understanding-20261201-37 全部通過');
