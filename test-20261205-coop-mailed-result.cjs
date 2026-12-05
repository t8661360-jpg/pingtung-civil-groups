const {route}=require('./election-incident-clock.js'),assert=require('node:assert/strict'),test=require('node:test');
test('an objection mailed after a meeting is not a mailed ballot',()=>{
 for(const q of [
 '更正，不是協會，是普通合作社。我是一個有投票資格但那天沒去的社員，會後第二天才看到結果。可否提出、交誰、要書面還是群組留言、會議後多久、用郵寄的郵戳或到件日怎麼看？',
 '合作社我是選舉人、那天沒出席，散會後才收到理事選上的結果，想寄一封信反映，有幾天、寄哪裡？',
 '一般合作社我有投票資格，那天沒去。後來聽到理事選出來怪怪的，有幾天可以寄封信反映，要寄哪邊？'
 ]){
  const x=route(q);assert.ok(x,q);assert.match(x.summary,/會議後三日內.*書面.*主管機關.*郵戳/);assert.equal(x.ballotIssueContext.attendance,'no');
 }
});
test('actual postal voting and other groups stay outside; mere non-voting is not absence',()=>{
 assert.equal(route('普通合作社的社員代表本來是通訊投票，哪天才能寄回選票？'),null);
 assert.equal(route('信用合作社理事選舉我沒去，會後才看到結果，怎麼寄信提異議？'),null);
 const a=route('普通合作社選理事，我有出席但沒有去投票。對主席宣布的選舉結果有異議，當下向誰提出？');
 assert.equal(a.ballotIssueContext.attendance,'yes');assert.match(a.summary,/當場向會議主席/);
});
test('unclear attendance yields separate routes',()=>{
 const q='普通合作社現場選理事，現在對宣布的選舉結果有異議，可以寄書面嗎？';
 const a=route(q);assert.equal(a.choices.length,2);
 const y=route('櫃檯確認合作社選舉在場:yes',a.ballotIssueContext);
 const n=route('櫃檯確認合作社選舉在場:no',a.ballotIssueContext);
 assert.match(y.summary,/當場向會議主席/);assert.match(n.summary,/會議後三日內.*主管機關/);
});
