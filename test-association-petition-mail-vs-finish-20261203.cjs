const test=require('node:test'),a=require('node:assert/strict'),{explicitAssociationPetitionClock}=require('./requested-extraordinary-meeting');
const examples=[
 '一般協會會員大會書面連署，理事長收到後三十日之內，是開完還是發通知？',
 '普通協會的臨時會員大會，理事長已拿到會員具名提議，30日是通知寄出去還是大會已經開完？',
 '我們一般協會70位會員中14位寫信請求臨時會員大會，收件後是30天要開完嗎，逾期後能自己開嗎？'];
test('separate receipt-to-completion from pre-meeting notice',()=>{
 for(const q of examples){
  const result=explicitAssociationPetitionClock(q);a.match(result?.summary??'',/30日內要把臨時會員大會開完/,q);
  a.match(JSON.stringify(result.steps),/會前15日.*不能直接另發正式召集通知.*指定理事/s);
 }
 a.match(explicitAssociationPetitionClock(examples[2]).summary,/至少 14 人.*14 人達/);
});
test('explicit board correction and half versus majority',()=>{
 const q='更正，是一般協會理事會不是會員大會，過半理事書面請求，收到後15日是開完還是發通知？';
 a.match(explicitAssociationPetitionClock(q)?.summary??'',/15日內要把臨時理事會開完/);
 const poll='我們一般協會理事會，10名理事有5名已正式書面請求，收件後15天要發通知還是開完？';
 const rejected=explicitAssociationPetitionClock(poll);
 a.equal(rejected.requestedMeetingContext.all,10);
 a.equal(rejected.requestedMeetingContext.signed,5);
 a.match(rejected.summary,/在任 10 人、5 位.*未達過半所需的 6 位.*不能啟動15日/);
 for(const x of [examples[0].replace('一般協會','普通合作社'),examples[0].replace('一般協會','法院登記的一般協會'),'一般協會會員大會閉會後30日是否要報備？'])a.equal(explicitAssociationPetitionClock(x),null,x);
});
