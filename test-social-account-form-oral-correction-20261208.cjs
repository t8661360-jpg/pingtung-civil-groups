'use strict';
const test=require('node:test'),a=require('node:assert/strict'),r=require('./annual-finance-filing').socialClosingForms;
test('actual income, even expressed as money received, chooses full form over threshold',()=>{
 for(const q of ['我們協會去年實際進帳三百零一萬元，手上有簡式跟普通的決算表，要拿哪張？','我問的是全年實收，不是預算；三百零一萬的是一般協會，決算表可不可以填附件二？']){
  const x=r(q);a.match(x.summary,/301 萬元.*應用附件一/);
 }
});
test('signed context preserves the organization and treats the corrected number as actual income',()=>{
 const x=r('一般協會，去年決算收入剛好300萬，我不是問今年預算。我想知道表式、涵蓋期間、誰編、幾月前編好、誰要先審？');
 a.match(x.summary,/300 萬元.*可以用附件二/);
 const y=r('更正，去年實際收入不是剛好三百萬，是三百零一萬，不是改預算，表式要換嗎？',x.annualFinanceContext);
 a.match(y.summary,/301 萬元.*應用附件一/);
 const z=r('更正實際收到的是剛好三百萬，不是三百零一萬。附件還是用一嗎？',y.annualFinanceContext);
 a.match(z.summary,/300 萬元.*可以用附件二/);
});
test('no inference from a budget, an approximation, or an organization unsafely guessed',()=>{
 for(const q of ['不確定是一般協會還是商業同業公會，實際收入301萬，決算用哪套表式？','普通合作社去年實際收入301萬，決算用哪套表式？'])a.equal(r(q),null);
 const x=r('一般協會去年年度決算總收入大概三百萬元，附件一或附件二？');
 a.doesNotMatch(x.summary,/應用附件一|可以用附件二/);
});
