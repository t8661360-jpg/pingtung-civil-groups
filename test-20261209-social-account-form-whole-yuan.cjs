const {test}=require('node:test');const a=require('node:assert/strict');
const {socialClosingForms:route}=require('./annual-finance-filing.js');
test('one yuan over the boundary is not truncated to three million',()=>{
 for(const q of ['另問，這次不是整三百萬，是一般協會的年度決算總收入三百萬零一元，附件二還能用嗎？','一般協會年度決算總收入300萬零一元，附件二能用嗎？','一般協會年度決算總收入三百萬一千二百三十四元，附件一還是附件二？']){
  const r=route(q);a.match(r.summary,/超過 300 萬元，應用附件一/,q);
 }
 const corrected=route('一般協會的決算總收入不是三百萬零一元，是三百萬元整，附件二可不可以？');a.match(corrected.summary,/可以用附件二/);
});
test('standalone threshold, approximation and conflicting concatenation are safe',()=>{
 a.match(route('一般協會年度決算總收入正好300萬元，附件二可不可以？').summary,/剛好 300 萬元/);
 a.match(route('一般協會年度決算總收入3,000,001元，附件二能不能用？').summary,/3,000,001 元.*附件一/);
 for(const q of ['一般協會年度決算總收入約三百萬零一元，附件二能用嗎？','一般協會年度決算總收入三百萬零一萬元，附件二能用嗎？'])
  a.doesNotMatch(route(q)?.summary??'',/可以用附件二|應用附件一/,q);
});
