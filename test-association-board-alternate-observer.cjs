const test=require('node:test');
const assert=require('node:assert/strict');
const {socialBoardCounts}=require('./representative-proxy-cap.js');
const FULL_CASES = [
 [
  "8-direct",
  "一般協會現任理事八人，臨時理事會有四人親自出席。只有一名候補理事到場列席，能表決嗎？",
  [
   "至少 5 位",
   "只算 4 位",
   "不能作成有效決議"
  ]
 ],
 [
  "8-oral",
  "協會八個理事一半真的有來，還有一個候補坐著聽，能算過半先投票嗎？",
  [
   "至少 5 位",
   "只算 4 位",
   "不能作成有效決議"
  ]
 ],
 [
  "8-reverse",
  "不是只有四個在任，是一般協會理事八名，會議當天四個到，候補還沒遞補，算了候補才五個。可不可以成會？",
  [
   "至少 5 位",
   "只算 4 位",
   "不能作成有效決議"
  ]
 ],
 [
  "8-completed-replacement",
  "更正，一位正任理事已依法出缺，候補已正式遞補，本次一般協會仍有八位在任理事。四位原本理事和新遞補一位都到，能表決嗎，普通案三票同意夠不夠？",
  [
   "合計 5 位",
   "至少須 3 票",
   "3 票達普通議案"
  ]
 ],
 [
  "8-unknown",
  "不確定候補是否已正式遞補，但一般協會在任總數是八，其他四位理事到。先說能確定的部分、需要查哪個事實？",
  [
   "確認 4 位",
   "核對是否已依法完成遞補",
   "不能先表決"
  ]
 ],
 [
  "7-direct",
  "一般協會現任理事7位；理事會4位正任本人出席，第5人是尚未遞補的候補，只列席。普通案3票同意，成會與表決怎麼算？",
  [
   "有效出席",
   "只算 4 位",
   "3 票達普通議案"
  ]
 ],
 [
  "7-oral",
  "我們協會有七個現在當理事的，有四個真的來，還有一個候補旁聽沒正式頂上。普通案贊成三個，能不能過？",
  [
   "只算 4 位",
   "3 票達普通議案"
  ]
 ],
 [
  "7-denial",
  "不是五個理事到場，是一般協會7名現任中4名本人出席，旁聽的是候補，沒遞補。普通議案3票同意，請算各門檻。",
  [
   "只算 4 位",
   "3 票達普通議案"
  ]
 ],
 [
  "7-mixed-record",
  "一般協會仍是七位正式理事、四位本人親到，帶來一位沒遞補的候補旁聽、另一位理事只有委託書。普通議案三票同意，能成會嗎，這兩位可計入嗎，會議紀錄怎麼註明？",
  [
   "只算 4 位",
   "3 票達普通議案",
   "另列候補列席",
   "不能用委託書"
  ]
 ],
 [
  "8-mixed",
  "更正，一般協會不是七個現任，是八個現任，其餘一樣，正任四位本人出席，候補仍沒遞補。這樣普通案三票能作成決議嗎？",
  [
   "至少 5 位",
   "只算 4 位",
   "不能作成有效決議",
   "3 票同意"
  ]
 ]
];
function check(q,required,prior){
 const res=socialBoardCounts(q,prior);
 assert.equal(res?.boardAttendanceContext?.kind,'director-alternate',q);
 const answer=res.summary+'\n'+res.steps.flat().join('\n');
 for(const phrase of required)assert.ok(answer.includes(phrase),phrase+' absent in '+answer);
 assert.ok(res.refs.some(r=>r.source.endsWith('flno=17')));
 return res.boardAttendanceContext;
}
for(const [name,q,required] of FULL_CASES)test(name,()=>check(q,required));
test('correcting same eligible roster updates quorum without counting a guest',()=>{
 const prior=check(FULL_CASES[5][1],FULL_CASES[5][2]);
 check('更正，這場不是七個現任，是八個現任，其餘一樣，正任四位本人出席，候補仍沒遞補。這樣普通案三票能作成決議嗎？',['至少 5 位','只算 4 位','不能作成有效決議'],prior);
});
test('new organization, different meeting and special votes remain separate',()=>{
 const prior=check(FULL_CASES[0][1],FULL_CASES[0][2]);
 for(const q of ['換題：普通合作社社員大會有100位、51人到場，普通案26票是否可以？','一般協會監事會有八位在任監事，四位出席，一個候補監事來列席，可不可以表決？','一般協會會員大會八位現任理事只有四個出席，理事的候補可不可以投票？','一般協會理事會八位理事四位出席，一位候補列席，今天能不能改選理事長？']){
  assert.notEqual(socialBoardCounts(q,prior)?.boardAttendanceContext?.kind,'director-alternate',q);
 }
});
