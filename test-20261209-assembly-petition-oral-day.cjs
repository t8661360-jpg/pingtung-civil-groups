const {test}=require('node:test'),a=require('node:assert/strict'),{qualifiedAssemblyReceipt:r}=require('./requested-extraordinary-meeting');
const p='一般協會只有縣府立案，臨時會員大會，60名正式會員中12位書面請求，';
test('spoken counts and a clearly signed for ordinal are decided separately',()=>{
 const q='我們60個會員，12個親簽請理事長開會員大會，簽收後才第十六天，算拖過頭了嗎？只有縣府立案。';
 const x=r(q);a.match(x.summary,/60 人.*12 人.*16 日.*不能認定已超過30日/);
 const y=r('一般協會未向法院登記，六十個當中十二位已交書面，會員大會收件第十六天還走多久？');
 a.equal(y.receiptScope.days,16);
 const z=r(p+'理事長收到31天仍沒開，決算還未通過，可否自己發通知或送備查？');
 a.match(z.summary,/已超過實收後30日/);a.match(JSON.stringify(z.steps),/不能作為已通過的決算/);
});
test('do not start the deadline without valid delivery or use an insufficient request',()=>{
 a.match(r(p+'寄了16天，沒有收到回執，所以逾期嗎？').summary,/不能判定30日已過/);
 a.match(r(p.replace('12位','11位')+'收到31天仍沒開，逾期嗎？').summary,/人數不足/);
 a.match(r('一般協會連署請開臨時會員大會，但不確定有沒有法院法人登記、人數和收到的日期，能直接說逾期嗎？').summary,/現在不能認定已逾期/);
});
test('carry explicitly corrected day but never carry into another topic or entity',()=>{
 const x=r(p+'收到31天仍沒開，逾期嗎？').receiptScope;
 const y=r('更正，只有今天第十六日，其他都不變，僅問已經過期了嗎？',x);
 a.equal(y.receiptScope.days,16);a.equal(y.receiptScope.all,60);
 for(const q of ['另外改問戶籍謄本申請費用','更正是另一場臨時理事會','已向法院登記為社團法人，臨時會員大會，12/60書面請求，已收第31天？','一般協會只有縣府立案，臨時會員大會12/29書面請求，已收第31天？'])a.equal(r(q,x),null,q);
});
