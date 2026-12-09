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
test('plain-language accrued total and corrected mixed-script last yuan',()=>{
 const direct=route('普通社會團體用權責發生制調整後的年度決算總收入正好新臺幣300萬元，可用附件二的決算報告表嗎？');
 a.match(direct.summary,/可以用附件二/);
 const ordinary=route('我們是一般協會啦，去年用權責算完進帳一共三百萬整，不是只有銀行收到的錢。可以填簡單那張報表嗎？');
 a.match(ordinary.summary,/可以用附件二/);
 const mixed=route('我們普通協會權責後年度決算總收入正好300萬元，可以用附件二嗎？12月9日會員大會閉會但沒通過決算，會議紀錄和決算能一起等下次嗎？');
 a.match(mixed.summary,/附件二.*還不能列為已通過.*閉會後30日/);
 const corrected=route('更正只改金額，是同一個普通協會權責調整後收入300萬零1元。那可以用附件二嗎？12月9日原大會紀錄期限有變嗎？',mixed.annualFinanceContext);
 a.match(corrected.summary,/3,000,001 元.*附件一.*還不能列為已通過/);
 a.match(JSON.stringify(corrected.steps),/真正閉會後 30 日內/);
 for(const q of ['一般協會的決算總收入約三百萬零1元，附件二能不能用？','一般協會還沒確認權責後年度決算總收入，只知銀行收了300萬零1元。附件二可以嗎？']) a.doesNotMatch(route(q)?.summary??'',/可以用附件二|應用附件一/,q);
});
