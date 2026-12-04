const a=require('node:assert/strict'),test=require('node:test'),{failedAssemblyAccounts:f}=require('./association-ordinary-annual-accounts');
const first='普通協會年度會員大會並沒開成，因只有不到半數會員到場，去年決算監事已審，想把帳跟紀錄先送。能否當成通過、沒開成的記錄寫什麼、是否要再依規定召會、是什麼日期開始各自算、要不要另外詢問主管機關？';
test('when there was no quorum, record failed assembly and separate accounts, future closed meeting, and prior instructions',()=>{
 for(const q of [first,'我們一般協會去年決算都準備好了，那天出席人數不夠，會員大會流會。紀錄怎麼寫，會計報告可以先報備嗎？']){
  const r=f(q);a(r);a.match(r.summary,/未成會.*不能.*通過決算/s);a.match(r.steps.flat().join(' '),/追認後才報備查.*該場實際閉會後30日內/s);
 }
 a.equal(f('那會議紀錄哪天報？',f(first).annualAccountsContext).annualAccountsContext.stage,'unheld');
});
test('does not treat held, hypothetical, successor meeting, or coop as a confirmed failed association assembly',()=>{
 for(const q of ['普通協會會員大會開完了，去年決算沒表決，會議紀錄要怎麼送？','一般協會，如果出席人數不夠造成大會流會，以後決算可以先報嗎？','普通合作社社員大會人數不夠流會，去年決算報備怎麼算？','換個問題，普通協會之前的會議紀錄可查嗎？'])a.equal(f(q,f(first).annualAccountsContext),null,q);
});

test('later valid meeting with approval uses its actual closure, not late-filing language',()=>{
 const r=f('更正，我們一般協會原先出席不夠流會，今天已依法開成會員大會，決算通過了，幾天要送？',f(first).annualAccountsContext);
 a.match(r.summary,/這次實際閉會後30日內.*不從前次流會/);a.doesNotMatch(r.summary,/漏送/);
});
