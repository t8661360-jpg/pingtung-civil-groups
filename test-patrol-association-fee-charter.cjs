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
const {duesEffect}=require('./association-fee-charter');
const stageQs=["屏東一般協會的臨時會員大會昨天正式開完，現場只宣布新會費，沒表決；理事長說三十天內送縣府就能照新金額從下月收，可以嗎？","協會大會說新金額要開始收會員會費，現場只公告沒有投票；填報縣府可以嗎？","我們一般協會調整會費，會員大會已表決通過，但還沒有報縣府核備，可以先收嗎？","我們一般協會要改收會費，不確定是大會真的表決還是只有在群組公布，可以先選嗎？","不是協會，我們普通合作社大會沒表決就調整會費能先收嗎？","我們協會不是問會費金額，是問章程只寫每年要收，繳納方式完全不寫可以嗎？"];
for(const q of stageQs.slice(0,2)){
 const r=duesEffect(q);
 assert.match(r.summary,/沒有表決通過.*不會讓新會費生效/);
 assert.match(r.steps[1][1],/閉會後30日內.*不能填成通過.*異動後30日內/);
 assert.equal(r.choices,undefined);
}
assert.match(duesEffect(stageQs[2]).summary,/主管機關尚未核備.*不能先/);
const stageChoices=duesEffect(stageQs[3]).choices;
assert.equal(stageChoices.length,3);
const stageBranches=stageChoices.map(x=>duesEffect(x.question));
assert.ok(stageBranches.every(x=>x&&!x.choices));
assert.match(stageBranches[0].title,/沒有表決/);
assert.match(stageBranches[1].title,/未核備/);
assert.match(stageBranches[2].title,/先查大會/);
assert.equal(duesEffect(stageQs[4]),null);
assert.match(documentedDues(stageQs[5]).summary,/應訂入章程/);

for(const q of [
 '換新的，普通協會會員大會決議的新會費尚未核備，下月能先用原本的匯款方式收新金額嗎？',
 '原本的轉帳方式不改。協會新會費已送件，但縣府還沒核備，會員大會決議的，下月可按新金額收嗎？',
 '社會團體大會通過新會費，繳納方式不變，縣府尚未核備就能先收嗎？'
]){
 const x=duesEffect(q);
 assert.match(x.summary,/尚未核備.*不能先.*不會讓新金額提前生效.*現行有效金額及繳法/,q);
 assert.doesNotMatch(x.steps[1][1],/未表決/);
}
for(const q of [
 '協會會員大會決議的新會費已經核備，可以沿用原來的匯款方式嗎？',
 '我想用LINE Pay繳普通協會既有會費，付款畫面可以代替正式收據嗎？',
 '普通合作社社員大會決議的新股金尚未核備，還是用舊匯款方式可以收新金額嗎？',
 '協會不確定大會有沒有表決，新會費尚未核備。'
]){
 const x=duesEffect(q);
 assert.ok(!x||x.choices,q);
}
