'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const {dualFiling}=require('./association-records-and-term');
test('formal and oral requests belong to activity oversight, not initial registration',()=>{
 for(const q of [
  '一般社會團體的活動，目的事業主管機關來函要求限期提供執行計畫、執行情形和財務報告，只有團體主管機關才有權要求嗎？',
  '我們協會辦活動，管這個活動的局處不是當初給我們立案的，來文說幾天內要看計畫、做到哪還有花費。可以只回縣府社會處嗎？',
  '不是要縣府把資料公開，也不是會員來查帳；是一般協會的活動主管單位發函有期限要活動計畫和收支報告，它可以要求嗎？']){
  const x=dualFiling(q);assert.match(x.summary,/目的事業主管機關也可以/);
  assert.match(JSON.stringify(x.steps),/不要只交社會處/);
  assert.equal(x.refs[0].source.split('=').at(-1),'19');
 }
});
test('sector permit and government information request are not confused',()=>{
 const x=dualFiling('我們協會公開招生收費授課、還有售票，目的事業主管機關來函要活動計畫和財務並訂期限。立案可代替許可嗎？');
 assert.match(x.summary,/協會立案不能代替/);assert.match(JSON.stringify(x.steps),/如果依該項/);
 assert.ok(x.refs.some(r=>r.source.endsWith('flno=20')));
});
test('explicit private requester contrast requires stated facts',()=>{
 const x=dualFiling('更正：不是主管機關發函，只有一位非會員的民眾要求我們協會限期給未公開的活動財務報告；他可以用會務輔導辦法第19條要求嗎？');
 assert.match(x.summary,/不是給民眾/);
 assert.equal(dualFiling('一般協會的營收報表會員可以查閱嗎？'),null);
 assert.equal(dualFiling('我們合作社目的事業主管機關來函要活動計畫和財務'),null);
 assert.equal(dualFiling('協會辦活動，收到一般會員來文要財務和活動計畫'),null);
});
