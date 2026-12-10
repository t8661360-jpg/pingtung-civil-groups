const {test}=require('node:test');
const assert=require('node:assert/strict');
const {financeRatification:f}=require('./budget-approval-stages.js');
test('late annual finance reports through both boards then assembly ratification',()=>{
 for(const q of ['我們是一般社會團體。原本排好的會員大會沒辦法如期開，年度工作報告、會計報告和今年預算，可不可以先經理事會和監事會通過，事後會員大會追認再送主管機關？','我們協會本來要開大會但開不成，去年的帳跟今年打算怎麼花，理監事各自點頭就能先處理、回頭再讓會員追認再送件嗎？','一般協會會員大會延期。不是只有理事會過，補充監事會也正式通過了；那是不是可以不用會員大會追認，現在就報主管機關？','協會這次大會趕不上，理監事聯席已經通過。那還要不要給會員追認、何時報備，去年會計報告還是一樣由理事會在年終了後三個月內編造嗎？']){
 const a=f(q);assert.match(a.summary,/大會追認，再報主管機關備查/);assert.match(a.steps[0][1],/會計年度終了後三個月內/);
 }
});
test('can meet, continuation, scope controls',()=>{
 const a=f('同樣是一般社會團體，但大會這次能照常開。理事會和監事會都過了，還能用延期的方式先跳過會員大會嗎？');
 assert.match(a.summary,/不能跳過/);
 assert.match(f('更正，大會本次不能如期開，還要追認嗎？',a.budgetApprovalContext).summary,/可以|可先/);
 for(const q of ['商業同業公會的會員大會延期，可以追認今年預算嗎？','協會會員大會延期後通知要再寄嗎？','普通合作社要是大會延期，應該如何追認決算？','普通協會的財務決算怎麼寫？','理監事聯席會要做幾份會議紀錄？'])assert.equal(f(q,a.budgetApprovalContext),null,q);
});
