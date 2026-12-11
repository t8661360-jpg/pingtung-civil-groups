const {test}=require('node:test');
const a=require('node:assert/strict');
const {socialClosingForms:r}=require('./annual-finance-filing.js');
test('plain-language exact receipts select Annex 2, even when budget is negated',()=>{
 for (const q of [
 '一般協會去年實收剛剛好三百萬，會員開會有通過，附表是不是填簡版那張？',
 '我不是問預算啦，講的是一般協會上一年度已通過的決算，實際收入整整三百萬元。正式是用哪一張表？',
 '一般協會去年總收入剛好300萬、不是補助額也不是預算。年度哪一段、誰編、何時編、監事要不要先審、可以用附件二嗎？'
 ]) a.match(r(q)?.summary??'',/可以用附件二/,q);
});
test('a same-case one-yuan correction does not inherit the old amount',()=>{
 const prior=r('一般協會去年決算總收入三百萬元整，附件二能用嗎？').annualFinanceContext;
 a.match(r('同一案更正，不是三百萬元整，是三百萬又一元，其餘條件不變。決算表式要換嗎？',prior)?.summary??'',/3,000,001 元.*應用附件一/);
 a.match(r('更正，同一個協會，同年度實收是三百萬多一元，不是剛好。表式要換嗎？',prior)?.summary??'',/3,000,001 元.*應用附件一/);
 a.doesNotMatch(r('更正，金額大概三百萬又三元，附件怎麼換？',prior)?.summary??'',/可以用附件二|應用附件一/);
});
test('answer mixed form + closure without treating an unvoted report as approved',()=>{
 const result=r('一般協會昨天已正式閉會、年度決算實收三百萬多一元但未表決。問會議紀錄多久送、哪份表、決算不能當通過對嗎？');
 a.match(result?.summary??'',/應用附件一.*不能列為已通過.*閉會後30日/);
 a.doesNotMatch(result.steps.map(row=>row[0]).join(' '),/來不及/);
 const recess=r('一般協會這場大會只是正式休會待續，決算收入三百萬多一元，未表決，會議紀錄什麼時候要報、要用哪張表？');
 a.match(recess.steps.flat().join(' '),/30日從實際閉會後才開始/);
});
test('an unknown amount never borrows the budget or changes another type’s format',()=>{
 a.doesNotMatch(r('一般協會不知道總收入，年度決算總收入不確定，年度預算100萬元，附件二可以嗎？')?.summary??'',/可以用附件二|應用附件一/);
 a.equal(r('商業同業公會年度決算實收剛好三百萬元，用哪張表？'),null);
 a.equal(r('一般協會單筆補助三百萬元要核銷，能用附件二嗎？'),null);
});
