const {test}=require('node:test'),assert=require('node:assert/strict');
const {socialNoticeTimeline}=require('./association-notice-dispatch-delivery.js');
const solve=(q,p)=>{const a=socialNoticeTimeline(q,p?.socialNoticeTimelineContext);assert.ok(a,q);return a};
const answer=(a,n)=>a.steps.find(x=>x[0]===n)?.[1]||'';
test('actual ordinary dispatch stays compliant across has it expired, one week and explicit denial',()=>{
 for(const q of [
 '普通協會開例行理事會，會前七日發出通知、會前五日收到，有沒有逾期？',
 '平常那場普通協會理事會不是急件，開會前一星期就把通知發出去了，大家晚兩天才拿到，會不會算太晚？',
 '一般協會例行理事會，不是有緊急事故，開會前七天就已寄出、五天前才到，符合通知時限嗎？'
 ]) assert.match(answer(solve(q),'理事會'),/7 日發出.+符合一般期限/);
});
test('old board and assembly records neither merge with next board notice nor go missing on correction',()=>{
 const a=solve('普通協會上次會員大會和理事會都已散會，要報哪些紀錄？另外下一次理事會會前七日發通知、五日前收到，有沒有逾期？');
 assert.match(answer(a,'理事會'),/7 日發出.+符合一般期限/);
 assert.match(answer(a,'已閉會的會員（代表）大會紀錄'),/30 日內報主管機關/);
 assert.match(answer(a,'前次理事會的會議紀錄'),/原則自行留存/);
 const b=solve('更正，下一次理事會，不是會前七天發，是會前六天才寄。兩份舊紀錄都不變。',a);
 assert.match(answer(b,'理事會'),/6 日才發出，未達/);
 assert.equal(answer(a,'已閉會的會員（代表）大會紀錄'),answer(b,'已閉會的會員（代表）大會紀錄'));
 assert.equal(answer(a,'前次理事會的會議紀錄'),answer(b,'前次理事會的會議紀錄'));
});
test('explicit meeting day is late, while bare today must not be guessed',()=>{
 const a=solve('換題：一般協會監事會因緊急事故召開臨時會，前一天寄通知，開會當天才到，這樣能用緊急例外嗎？');
 assert.match(answer(a,'監事會'),/開會當天才送達，未符合/);
 const b=solve('普通協會緊急臨時監事會前一天寄出，當天才到，是否符合緊急例外？');
 assert.match(answer(b,'監事會'),/還不能確認/);
 assert.doesNotMatch(answer(b,'監事會'),/未符合這項/);
});
test('only historical board records do not add a fictional assembly filing, and resets are isolated',()=>{
 const a=solve('普通協會上次理事會已開完的紀錄是否要報？另下一次理事會會前七日前寄出、前五日才收到，有沒有逾期？');
 assert.equal(answer(a,'已閉會的會員（代表）大會紀錄'),'');
 assert.match(answer(a,'前次理事會的會議紀錄'),/原則自行留存/);
 assert.equal(socialNoticeTimeline('換題：普通合作社社員大會的通知與紀錄期限？',a.socialNoticeTimelineContext),null);
});
