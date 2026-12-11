const {test}=require('node:test'),a=require('node:assert/strict'),{qualifiedAssemblyReceipt:r}=require('./requested-extraordinary-meeting');
test('eleven of sixty does not initiate a deadline even at day thirty-one',()=>{
 for(const q of ['一般協會只有縣府立案，會員60人11人寫信請開臨時會員大會，理事長收到31天都沒開，達門檻嗎？','我們一般協會沒去法院登記，六十個會員裡才十一個親簽。會長已簽收三十一天，還能要求他開會員大會嗎？','不是理事會，是一般協會臨時會員大會，只有主管機關立案。會員60人11人連署了，收件後第31天，縣府可指定理事嗎？']){
  const x=r(q);a.match(x.summary,/60 人.*11 人.*至少 12 人.*人數不足.*不能從這次請求起算/);
 }
});
test('clearly delivered corrected petition is new, not the old deadline',()=>{
 const x=r('一般協會只有縣府立案，會員60人11人正式書面請求，理事長已收31天沒開臨時會員大會');
 const y=r('更正現在有12名書面連署，且這一份已重新送達理事長16天；其他不變，只問是否已逾期。',x.receiptScope);
 a.equal(y.receiptScope.days,16);a.match(y.summary,/12 人.*實收 16 日.*不能認定已超過30日/);
});
test('privacy, accounting approval, and petition versus ballot are independent steps',()=>{
 const x=r('一般協會只有縣府立案，會員60人11人正式書面請求，理事長已收31天沒開臨時會員大會；決算沒通過能不能送；要不要把連署的電話和地址公開；可不可以把連署視為表決票？');
 const steps=Object.fromEntries(x.steps);
 a.match(steps['連署原件及個資不要公開'],/不能.*公開群組/);
 a.match(steps['決算與召集另算'],/不能作為已通過的決算/);
 a.match(steps['書面召集請求不是表決'],/不是.*表決票/);
 a.equal(r('一般協會只有縣府立案，分開兩個會，會員大會60人12人連署，理事會五人書面連署，已收31天。'),null);
});
