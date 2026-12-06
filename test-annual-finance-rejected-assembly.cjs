const {test}=require('node:test'),assert=require('node:assert/strict'),f=require('./annual-finance-assembly-branches.js');
const ask=(q,state,p)=>{const a=f(q,p?.annualFinanceAssemblyBranchesContext);assert.ok(a,q);assert.deepEqual(a.annualFinanceAssemblyBranchesContext.states,state);return a};
const row=(a,k)=>a.steps.find(s=>s[0].includes(k))?.[1]??'';
test('ordinary association rejection requires approved financial resubmission but actual minutes still report',()=>{
 const a=ask('一般協會去年的決算，會員大會有開，但大家沒有通過。那我可以先把沒通過的財報當成已核可報縣府嗎？會議紀錄要怎麼寫？',{social:'rejected'});
 assert.match(row(a,'一般社會團體'),/不適用因故未如期.+經大會通過後/);
 assert.match(row(a,'大會紀錄'),/不可寫成通過.+實際閉會後 30 日/);
 assert.ok(!a.refs.some(x=>x.source.includes('219285')));
});
test('county chamber and guild actual rejection follow MOI resubmission, no deemed extension',()=>{
 for(const [q,k] of [['縣商業會去年整年決算已有實際的會員代表大會投票不通過，能否先報正式決算？','chamber'],['我們商業同業公會都已把大會開完了，代表投票沒過那本去年的帳。那送縣府先嗎，還是要監事再審再開一場？','guild']]){
  const a=ask(q,{[k]:'rejected'});
  assert.match(a.steps[0][1],/重新編造或修正.+監事會審核.+再提下次.+通過後才報/);
  assert.match(a.steps[0][1],/不要自行認定原期限延長/);
  assert.ok(a.refs.some(x=>x.source.includes('219285')));
 }
});
test('separate actual rejection and postponement, correct only the chosen group',()=>{
 const a=ask('甲一般協會原定大會沒開，乙縣商業會已開但去年年度決算被表決否決。分兩邊的報備、追認及是否各有會議紀錄。',{social:'late',chamber:'rejected'});
 assert.match(row(a,'一般社會團體'),/追認後再報/);
 assert.match(row(a,'縣（市）商業會'),/不適用沒開大會先報的例外/);
 const b=ask('只更正乙縣商業會其實代表大會未開，不是已開後否決，甲也維持未開。兩邊誰先報主管機關？',{social:'late',chamber:'late'},a);
 assert.match(row(b,'縣（市）商業會'),/應先報主管機關/);
 assert.doesNotMatch(row(b,'縣（市）商業會'),/8522961/);
});
test('do not catch supervisor rejection or hypothetical; unresolved vote can clarify independently',()=>{
 assert.equal(f('商業同業公會去年決算被監事會退回，大會還沒開，要報備嗎？'),null);
 assert.equal(f('一般協會如果大會決算不通過，會議紀錄怎麼報？'),null);
 assert.equal(f('普通協會去年決算大會沒通過修章，何時報？'),null);
 const a=ask('甲普通協會前一整年決算在會員大會表決沒有通過；乙縣商業會決算原定會員代表大會沒開。分十項：兩邊編表多久、監事是否先審、甲實際開完的紀錄時點、乙未閉會能否報成已開、甲沒通過如何改、乙延期報備與追認順序、兩邊的報備不要混在一起。',{social:'rejected',chamber:'late'});
 const b=ask('只補充乙不確定表決結果，甲確實沒通過。先回答確定的部分。',{social:'rejected',chamber:'unknown'},a);
 assert.ok(b.choices.every(v=>v.question.includes('chamber')));
 assert.ok(b.choices.find(v=>v.question.endsWith('rejected')));
 const c=ask('櫃檯確認年度大會:chamberrejected',{social:'rejected',chamber:'rejected'},b);
 assert.match(row(c,'縣（市）商業會'),/重新編造或修正/);
});
