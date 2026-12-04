const test=require('node:test'),assert=require('node:assert/strict');
const {heldButUnapprovedAccounts}=require('./association-ordinary-annual-accounts.js');
const base='協會的會員大會還沒審議，兩個會都過了。先送完年度帳再回大會追加可以嗎？去年是十二月底結，三月已把決算編好。';
for(const [id,q] of [
 ['reordered',base],
 ['formal','一般協會年度決算已編好，理事會及監事會都通過了。會員大會尚未審查決算，現在可以先報備嗎？'],
 ['colloquial','協會年度帳弄好了，兩邊的會都點頭，大會還沒討論這筆決算。能先送縣府嗎？'],
 ['minutes','一般協會的理監事會已通過年度決算，會員大會開過，但決算還沒提報會員大會。能先送備查？大會的紀錄也要送嗎？']
]){
 test(id,()=>{
  const answer=heldButUnapprovedAccounts(q);
  assert.ok(answer?.summary.includes('不能先把決算當成已通過送備查'),JSON.stringify(answer));
  assert.ok(answer.steps.flat().join('').includes('通過後'));
  assert.ok(answer.refs.some(x=>x.source.endsWith('flno=11')));
  if(id==='minutes')assert.ok(answer.steps.flat().join('').includes('閉會後30日內'));
 });
}
test('change of facts and unrelated organizations are not intercepted',()=>{
 for(const q of [
  base+'更正，會員大會確實正式通過。',
  '普通合作社社員大會尚未審議決算，兩個會都過了，能否先送年度帳？',
  '一般協會如果會員大會還沒審議、兩個會過了，能否先送決算？'
 ]){
  assert.notEqual(heldButUnapprovedAccounts(q)?.title,'兩會通過也不能代替大會審議',q);
 }
});
