const{test}=require('node:test');const assert=require('node:assert/strict');
const{clearExpulsionTally:f}=require('./association-special-resolution-tally.js');
test('associations use effective attendance, not the roster, to find votes required',()=>{
 for(const q of [
  '一般協會會員大會應到100人、有效出席60，除名案有39票同意，這案通過了嗎？',
  '我們一般協會開大會，一百個應到有來六十個，要把會員給除籍，贊成三十九個，這樣算有過沒過？',
  '不是修章，也不是理事會。贊成39票、有效出席60位、全體100位，普通協會會員大會表決的是會員除名，有通過嗎？'
 ]){const r=f(q);assert.match(r.summary,/出席 60 人/);assert.match(r.summary,/40 票同意；39 票不足/);}
});
test('ordinary agenda keeps its 31 votes and confirmed correction replaces only expulsion',()=>{
 const r=f('一般協會應到100、60位有效出席，普通案31票、會員除名39票。兩個結果分開說，原會議紀錄要在閉會後多久備查？');
 assert.match(r.summary,/39 票不足/);assert.match(r.steps.flat().join(''),/31 票已達/);assert.match(r.steps.flat().join(''),/實際閉會後30日/);
 const c=f('更正，會員除名案實際是40票贊成，不是39票。其他條件不變。',r.associationSpecialTallyContext);
 assert.match(c.summary,/40 票達到票數門檻/);
});
test('does not apply ordinary association arithmetic to other organizations or amendments',()=>{
 for(const q of ['普通合作社社員大會應到100、到60、會員除名39票，是否足？',
 '一般協會會員大會應到100、到60，章程修正39票，是否通過？',
 '一般協會應到100、60位有效出席，除名案只有可能39票，不知道是否有正式同意票。']) {
  if(!q.includes('可能'))assert.equal(f(q),null);
  else assert.doesNotMatch(f(q)?.summary??'',/39 票達到票數門檻/);
 }
});
