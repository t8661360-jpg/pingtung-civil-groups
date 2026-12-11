const test=require('node:test'),assert=require('node:assert/strict'),f=require('./annual-finance-filing').socialClosingForms;
test('已調整總收入300萬可填簡式，含白話、否定銀行金額與已閉會混問',()=>{
 for(const q of ['一般協會依權責發生制編完年度決算，經調整後總收入正好三百萬元，可以用附件二嗎？','協會這份帳已按權責調整，年度決算收入剛剛好三百萬，能不能填簡式？','不是銀行戶頭共進多少，是一般協會已做完決算的年度總收入三百萬整，簡式表可以嗎？']){
  const a=f(q);assert.match(a?.summary??'',/^年度決算總收入 300 萬元.*附件二/);
 }
 const b=f('更正，不是三百萬整，是一般協會依權責調整後的年度決算總收入三百萬零一元。簡式表可用嗎？另外決算未通過，已閉會的會員大會紀錄還要報嗎？');
 assert.match(b?.summary??'',/3,000,001 元.*附件一.*決算還不能.*實際閉會後30日/);
});
test('銀行實收不是決算，即使未收款依法認列也不能草率選簡式',()=>{
 for(const q of ['一般協會銀行實收299萬9千，同年度依法要認列收入另2000沒收。簡式是否可用？我沒有算正式決算總收入。','一般協會銀行實收三百萬，決算總收入怎麼算？可以用附件二嗎？']){
  const a=f(q);assert.match(a?.summary??'',/^先不要只拿銀行實收.*尚未收到/);assert.equal(a.annualFinanceContext.income,null);
 }
 assert.equal(f('商業公會依權責編完年度決算總收入三百萬零一元，可以用附件二嗎？'),null);
});
