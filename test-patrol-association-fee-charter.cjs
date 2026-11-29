'use strict';
const assert=require('node:assert/strict');
const {feeCharter}=require('./association-fee-charter');
for(const q of ['協會要調高常年會費，只要會員大會通過就好，還是要連章程一起修改？','協會章程寫常年會費500元，改成600元要修章嗎？','協會依章程調整會費一定要修章嗎？']){
 const a=feeCharter(q);
 assert.match(a.title,/寫死金額/);
 assert.match(a.summary,/必須一併修章/);
 assert.match(a.summary,/三分之二以上同意/);
 assert.match(a.summary,/不一定需要修章.*核備後才能實施/);
 assert.match(a.summary,/沒有明確標準，不能直接認定不用修章/);
 assert.equal(a.statutes[0].title,'社會團體財務處理辦法第14條');
}
for(const q of ['會費可以調漲嗎','商業同業公會會費調高要修章嗎？','協會調整章程後退費怎麼算？','章程規定不繳會費可以除名嗎？'])assert.equal(feeCharter(q),null,q);
console.log('association fee charter OK');
const {documentedDues}=require('./association-fee-charter');
for (const q of [
  '我們協會不是問會費金額，是問章程只寫每年要收，繳納方式完全不寫可以嗎？',
  '另外問新的：一般協會訂章程需不需要列會費怎麼收？',
  '先寫常年會費，以後才補收費方式，這樣章程可以不寫嗎？'
]){
  const ans=documentedDues(q);
  assert.match(ans.summary,/不能只寫.*怎麼繳/);
  assert.match(ans.steps[0][1],/第14條.*標準及繳納方式/);
  assert.match(ans.steps[1][1],/第33條.*核備後施行/);
  assert.ok(ans.refs.some(r=>r.source.endsWith('flno=14')));
}
for(const q of ['合作社會費的方式可以不寫在章程嗎？','商業同業公會章程沒寫會費怎麼辦？','協會章程漏寫會費，可以先追欠費及刪名冊嗎？','協會欠費，原本會費要改成轉帳，要修章嗎？']) assert.equal(documentedDues(q),null);
