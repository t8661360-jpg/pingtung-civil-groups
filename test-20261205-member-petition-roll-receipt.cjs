'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {explicitAssociationPetitionClock:run}=require('./requested-extraordinary-meeting');
test('ordinary member petition: exact fifth, corrected fifth, no alternate request',()=>{
 const a=run('一般協會只有縣府立案，沒有法人登記；最近名冊60位會員，有12位以書面連署請開臨時會員大會，雙掛號已簽收逾30天仍沒開完。是否達連署門檻、能請縣府指定理事召集嗎？');
 assert.match(a.summary,/60 位會員.*12 人書面連署。12 人達.*逾30日.*指定一位理事/);
 const b=run('我們是一般協會沒有在法院登記，名冊上六十個人，十二個合簽請理事長加開會員大會。回執有，超過三十天了還沒開完，這樣可以去請縣府找理事來開嗎？',a.requestedMeetingContext);
 assert.match(b.summary,/12 人達.*逾30日/);
 const c=run('換新題，仍是僅縣府立案的一般協會，名冊60位，但只有11位會員以書面連署請開臨時會員大會，沒有多數理事連署或監事會發函。理事長已收超過30天，達這一條的移請指定門檻嗎？',b.requestedMeetingContext);
 assert.match(c.summary,/12 人書面連署。11 人不足.*不啟動30日/);
 const d=run('同一場更正，不是11人，書面有效簽名12人，名冊仍是60人，這份還沒送達。可以在群組自己通知嗎？',c.requestedMeetingContext);
 assert.match(d.summary,/12 人達.*實收有效書面連署後30日/);
 assert.doesNotMatch(d.summary,/已逾期|可備件/);
 const atBoundary=run('一般協會只有縣府立案，名冊60人、有12人書面連署開臨時會員大會。雙掛號已簽收，現在是第30日還沒開完。可以請縣府指定理事嗎？');
 assert.match(atBoundary.summary,/實收有效書面連署後30日內/);
 assert.doesNotMatch(atBoundary.summary,/可備件請/);
 assert.ok(!run('一般協會只有縣府立案，沒說全體會員多少人。有12位會員，以書面連署開臨時會員大會。雙掛號簽收逾30天仍沒開完。')?.numericMemberPetition);

 for(const q of ['換新題，普通合作社社員大會60位會員、12人聯名，可請縣府指定召集嗎？','一般協會已向法院完成法人登記，名冊60位，有12人正式書面連署要開臨時會員大會，理事長超過30天沒開完。','一般協會只有縣府立案，名冊60位，有11位聯署請開臨時會員大會，但監事會另有發函要求。']){
  assert.ok(!run(q,a.requestedMeetingContext)?.numericMemberPetition,q);
 }
});
