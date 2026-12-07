/* 理解把關 2026-12-07 第63輪：
   1.「合作社社員要退社要提前多久講」被「退社後不能當理事、多久可以再入社」搶答（只因有「多久」）→ round-fixes 該規則遇「提前／事先／幾個月前／前要講」且沒提理事、再入社時不接，交給 coopWithdraw（三個月前提出）
   2.「理事長想辭職，他也是會員代表，兩個都要辭嗎」只答理事長辭職流程（答一半）→ chairResign 遇會員代表＋兩個／也要／一起不接；answer-guard 新增 dualRoleResign63：問身兼兩職辭一個另一個要不要辭，答案沒同時談到兩個身分 → 選單 */
const fs=require('fs');
const r=require('./round-fixes.js');
let bad=0;
const fail=(q,msg)=>{bad++;console.log('✗',q,'=>',msg)};
const T=q=>{const a=r.verifiedRoundAnswer(r.normalizeQuestion(q),{});return (a&&a.title)||''};

/* 1 合作社退社要提前多久 */
for(const q of ['合作社社員要退社要提前多久講','合作社退社要多久前說','社員想退出合作社要事先多久通知','合作社退社要幾個月前提出','我想退社，合作社要提前多久講','合作社退社要事前多久申請']){
  if(!/三個月前提出/.test(T(q)))fail(q,'應答退社三個月前提出，實際「'+T(q)+'」');}
for(const q of ['合作社退社後多久可以再入社','合作社退社後還能當理事嗎']){
  if(!/退社後不是社員/.test(T(q)))fail(q,'對照：仍答退社後不能當理事／再入社，實際「'+T(q)+'」');}

/* 2 身兼兩職辭職 */
for(const q of ['理事長想辭職，他也是會員代表，兩個都要辭嗎','理事長辭職會員代表也要一起辭嗎','理事長請辭的話，會員代表要不要一併辭']){
  if(/理事長請辭：書面提出/.test(T(q)))fail(q,'規則層不應只答理事長辭職流程');}
if(!/理事長請辭：書面提出/.test(T('理事長要辭職')))fail('理事長要辭職','對照：仍答理事長請辭');
{ const g=fs.readFileSync('./answer-guard.js','utf8');
  const pick=re=>{const m=g.match(re);if(!m)throw new Error('answer-guard.js 缺 '+re);return m[0]};
  const NFK=s=>String(s||'').normalize('NFKC').replace(/\s+/g,'').replace(/臺/g,'台');
  const answerText=a=>NFK([a.title,a.summary,(a.steps||[]).join(''),(a.notes||[]).join('')].join('｜'));
  const similar=()=>[];const menu2=()=>({title:'您是不是要問以下相關的問題？',guarded:true});
  const window=undefined;
  const code=pick(/const ROLES63[\s\S]*?\n  function dualRoleResign63[\s\S]*?\n  \}\n/);
  const f=eval('(()=>{'+code+';return dualRoleResign63})()');
  const chair={title:'理事長請辭：書面提出，經理事會決議後解任',summary:'理事長辭職要用書面提出，經理事會決議准予辭職，並在下一次會員大會提出報告。'};
  for(const q of ['理事長想辭職，他也是會員代表，兩個都要辭嗎','理事長辭職會員代表也要一起辭嗎','公會理事長要辭職，會員代表身分要同時辭掉嗎','理事長請辭的話，會員代表要不要一併辭','理事長不幹了，他兼的會員代表也要辭嗎','理事兼總幹事，辭了總幹事理事也要辭嗎']){
    const x=f(q,chair);if(!x||!x.guarded)fail(q,'應出選單');}
  for(const q of ['理事長要辭職','理事長辭職後還是會員嗎','理事長辭職要寫辭職書嗎'])if(f(q,chair))fail(q,'對照：單一身分不應攔');
  const both={title:'理事、監事可以兼任工作人員嗎：不可以',summary:'監事不得兼任會計、出納。'};
  if(f('監事兼會計，不做會計了監事也要一起辭嗎',both))fail('監事兼會計','對照：答案已同時談到兩個身分，不應攔'); }

if(bad)throw new Error('第63輪理解把關測試失敗 '+bad+' 項');
console.log('test-understanding-20261207-63 全部通過');
