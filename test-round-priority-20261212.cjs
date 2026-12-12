/* 2026-12-12 全站檢查逐題校正：
   1. round-priority.js：使用者第一次問、逐題規則已有明確答案時，較新的「先分情況」分流模組先讓出（選單後續不受影響）。
   2.「監事會審核決算沒通過，大會還可以照開嗎」不再被「決算不能跳過監事會」答成「不可以」，交給核退決算那則（台內社字第8605587號函）。
   3.「理事長過世了可以由他女兒接任嗎」答「家人不能直接接任」，不再只答一個月內補選。 */
const {test}=require('node:test'),a=require('node:assert/strict');
const r=require('./round-fixes.js');
const audit=require('./association-decision-audit.js');
const T=q=>{const x=r.verifiedRoundAnswer(r.normalizeQuestion(q),{});return (x&&x.title)||''};

test('rejected audit: round rule steps aside, decision audit answers that the assembly may still meet',()=>{
  for(const q of ['監事會審核決算沒通過，大會還可以照開嗎','決算被監事會核退，會員大會還能開嗎'])
    a.doesNotMatch(T(q),/決算不能跳過監事會直接送大會/,q);
  const x=audit.decisionAudit('監事會審核決算沒通過，大會還可以照開嗎');
  a.match(x.title,/大會可以依法召開/);
  a.ok(JSON.stringify(x).includes('台內社字第8605587號函'));
  /* 對照：真的沒送監事會，仍答不能跳過 */
  a.match(T('決算沒有經過監事會，可以直接送大會嗎'),/決算不能跳過監事會|決算先送監事會審核/);
});

test('chair died and a family member wants to take over',()=>{
  a.match(T('理事長過世了可以由他女兒接任嗎'),/家人不能直接接任/);
  a.match(T('理事長過世了要馬上補選嗎'),/補選/);
  a.doesNotMatch(T('理事長過世了要馬上補選嗎'),/家人/);
});

test('round-priority: triage yields to a specific verified answer only on a first ask',()=>{
  const calls=[];
  globalThis.verifiedRoundAnswer=q=>/鉛筆/.test(q)?{title:'選票哪些情形算無效：鉛筆圈寫無效'}:/難/.test(q)?{title:'抱歉，這個問題難倒小屏了'}:null;
  globalThis.verifiedBallotSequence=(q,held)=>{calls.push(q);return {title:'先判票、再計票'}};
  globalThis.verifiedAssociationPermitStatus=()=>({title:'廢止許可或解散'});
  delete require.cache[require.resolve('./round-priority.js')];
  require('./round-priority.js');
  a.equal(globalThis.verifiedBallotSequence('用鉛筆圈選票算有效嗎',null),null);
  a.equal(globalThis.verifiedBallotSequence('用鉛筆圈選票算有效嗎',{step:1}).title,'先判票、再計票','follow-up keeps triage');
  a.equal(globalThis.verifiedBallotSequence('櫃檯確認選票:pencil',null).title,'先判票、再計票','menu follow-up keeps triage');
  a.equal(globalThis.verifiedBallotSequence('很難的選票問題',null).title,'先判票、再計票','stumped round answer does not count');
  a.equal(globalThis.verifiedBallotSequence('選票怎麼算',null).title,'先判票、再計票','no round answer keeps triage');
  /* 只在特定問法讓出的模組 */
  globalThis.verifiedRoundAnswer=()=>({title:'主管機關可以解散協會'});
  a.equal(globalThis.verifiedAssociationPermitStatus('協會被廢止許可會怎樣',null).title,'廢止許可或解散');
  a.equal(globalThis.verifiedAssociationPermitStatus('被主管機關解散可以不服嗎',null),null);
});
