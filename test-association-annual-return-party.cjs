const{test}=require('node:test');
const assert=require('node:assert/strict');
const f=require('./association-ordinary-annual-accounts.js');
test('asking whether to deem minutes approved is not an actual assembly vote',()=>{
 const r=f('一般社會團體開完會員大會，去年帳退回去。理監事後來都同意了，可以視同大會已通過送備查嗎，這場大會紀錄要不要等？');
 assert.equal(r.annualAccountsContext.stage,'unknown');
 assert.match(r.summary,/不代表已有合法的大會決議/);
 assert.match(r.steps.flat().join(''),/實際閉會後30日/);
});
test('the actor that rejected the accounts is distinguished from a filing return',()=>{
 const r=f('不是縣府退件，是一般協會會員大會自己沒讓去年帳過。理監事後來點頭，可以算會員大會通過嗎？');
 assert.equal(r.annualAccountsContext.stage,'rejected');assert.match(r.summary,/不能取代大會決議/);
 const x=f('更正：真正有在會員大會完成表決並正式通過，不是會員大會退回，是縣府收件後要求補正。這樣還要重開大會嗎、紀錄期限另算嗎？',r.annualAccountsContext);
 assert.equal(x.annualAccountsContext.stage,'approved');assert.match(x.summary,/不因補件就一定要重開/);
 assert.match(x.steps.flat().join(''),/依補正函/);assert.match(x.steps.flat().join(''),/實際閉會後30日/);
 const again=f('更正，我們確實已經由會員大會正式通過，只是縣府要求補上一份監事先前已審過的附件，沒有修金額。原大會紀錄和這次補件的期限怎麼分？',x.annualAccountsContext);
 assert.equal(again.annualAccountsContext.stage,'approved');assert.match(again.steps.flat().join(''),/依補正函/);
});
test('a later revision to approved amounts is not a formatting correction',()=>{
 const r=f('一般協會年度決算已獲會員大會正式表決通過，交到縣府才被要求補一份漏附的監事審核意見書，金額沒有變。要不要重開、如果改金額怎麼辦？');
 assert.equal(r.annualAccountsContext.stage,'approved');assert.match(r.steps.flat().join(''),/送監事會審核.*再依法提/);
 assert.equal(f('普通合作社社員大會通過年度決算後，縣府要求補正，怎麼辦？'),null);
});
