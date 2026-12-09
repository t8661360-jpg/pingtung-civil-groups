const t=require('node:test'),a=require('node:assert/strict'),{socialClosingForms:f}=require('./annual-finance-filing');
t('full closed amount one yuan over requires the complete form for every phrasing',()=>{
 for(const q of ['一般協會年度決算總收入300萬零1元，會計報告用附件幾？','一般社會團體決算總收入新臺幣3,000,001元，該用標準附件一還是簡式？','不是預算也不是支出；更正，去年一般協會的決算實收是300萬零1，不是整300萬。會計報告哪一式？']){
  const r=f(q);a.equal(r.annualFinanceContext.income,3000001,q);a.match(r.summary,/3,000,001 元.*應用附件一/,q);
 }
});
t('plain spoken receipts establish the amount conditionally only',()=>{
 const r=f('我們一般協會去年收了三百萬又一塊，收支決算表選哪款？');
 a.equal(r.annualFinanceContext.income,3000001);
 a.match(r.summary,/如果這是按權責調整後的總收入.*3,000,001 元.*附件一/);
});
t('do not convert upcoming budget, bank receipts, or other legal entity to finalized revenue',()=>{
 const r=f('一般協會去年收入300萬又一塊、今年預算290萬；決算格式和總分類帳需要分開判斷嗎？');
 a.equal(r.annualFinanceContext.budget,2900000);a.equal(r.annualFinanceContext.income,3000001);
 a.match(JSON.stringify(r.steps),/預算未超過門檻/);
 a.equal(f('我們一般協會只知道今年預算300萬，不知道去年實收，會計報告可用附件二嗎？').annualFinanceContext.income,null);
 a.equal(f('普通合作社年度決算總收入三百萬又一元，一樣用社會團體財務處理辦法附件一嗎？'),null);
});
