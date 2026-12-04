const t=require('node:test'),a=require('node:assert/strict'),{socialClosingForms:f}=require('./annual-finance-filing');
t('both exact 300 boundaries route to appendix 2',()=>{for(const q of ['一般協會年度決算總收入正好300萬元，支出280萬元，會計報告可以用附件二嗎？','我們協會去年帳剛剛好入三百萬整，支出是兩百八十萬，決算可用比較簡單那份嗎？']){a.match(f(q).summary,/可以用附件二/);a.equal(f(q).annualFinanceContext.income,3000000);}});
t('the corrected income, not old number, expenditure or balance, determines appendix',()=>{const q='更正，我不是說收入三百萬，是一般協會的年度支出三百萬，收入三百零一萬。決算可用附件二嗎？';a.match(f(q).summary,/301 萬元.*應用附件一/);const m=f('一般協會年度總收入320萬元，淨結餘50萬元，今年預算290萬元。年度報告能用簡式嗎、要哪幾種帳表、還有總分類帳用決算總收入還是預算判斷？');a.match(m.summary,/應用附件一/);a.match(JSON.stringify(m.steps),/資產負債表.*預算未超過門檻/);});
t('do not infer actual income from spending, approximate figures, or a different group',()=>{a.equal(f('我們一般協會去年都花了差不多三百萬，但不記得年度決算總收入，要拿哪種表，差什麼資料才能判斷？').annualFinanceContext.income,null);a.equal(f('一般協會決算總收入約300萬，要用附件二嗎？').annualFinanceContext.income,null);a.equal(f('普通合作社總收入320萬元，決算用附件二嗎？'),null);});
t('generic attachment follow-up keeps the topic and applies corrected income',()=>{
 const p=f('一般協會的年度決算總收入三百零一萬，會計報告可用附件二嗎？').annualFinanceContext;
 a.match(f('更正上一個一般協會的年度決算總收入是三百萬整；其他暫時不用問，哪個附件？',p).summary,/300 萬元.*可以用附件二/);
 a.match(f('那決算總收入其實是兩百九十九萬，選哪個附件？',p).summary,/299 萬元.*可以用附件二/);
 a.doesNotMatch(f('那決算總收入其實是兩百九十九萬，選哪個附件？',p).summary,/剛好 300/);
 a.equal(f('另問：普通合作社決算總收入三百萬，要哪個附件？',p),null);
 a.equal(f('一般協會理事會一般開會要提前幾日前通知理事？',p),null);
});
