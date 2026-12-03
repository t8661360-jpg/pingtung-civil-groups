const test=require('node:test'),a=require('node:assert/strict'),{route}=require('./cooperative-petition-assembly');
const cases=[
 '另問，普通合作社準備社員大會，理事會已按時通知但會期排在十日後，社員聯署可否自行另開？',
 '我們普通合作社社員連署後，理事會十天內已寄通知，只是開會要再晚幾天，這樣社員可以自己另開嗎？',
 '一般合作社收到臨時社員大會通知，理事在請求提出後10天內已發，會要第十五天才開，連署社員能不能再發自己的通知？',
 '普通合作社的社員臨時會，請求書早交了，理事會第6天有發通知但排到20天後，這樣可不可以自己開另一場？'
];
test('timely notice does not give members a separate right merely because the meeting is later',()=>{
 for(const q of cases){
  const r=route(q);a.equal(r?.timelyCoopPetitionNotice,true,q);
  a.match(r.summary,/不能只因.*第10日.*自行另開.*發通知/);
  a.equal(r.choices,undefined,q);
 }
});
test('does not assume delivery happened when the user says no notice or misstates the organization',()=>{
 for(const q of [cases[0].replace('已按時通知','不確定有沒有在十日內發通知'),cases[0].replace('普通合作社','信用合作社'),cases[1].replace('普通合作社','一般協會'),cases[1]+' 另外要對決算追究責任。']){
  a.notEqual(route(q)?.timelyCoopPetitionNotice,true,q);
 }
});
