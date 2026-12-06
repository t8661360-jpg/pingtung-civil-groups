const {test}=require('node:test'),assert=require('node:assert/strict');
const {socialNoticeTimeline}=require('./association-notice-dispatch-delivery.js');
function solve(q,old){const a=socialNoticeTimeline(q,old?.socialNoticeTimelineContext);assert.ok(a,q);return a}
const text=(a,k)=>a.steps.find(x=>x[0]===k)?.[1]??'';
test('recognizes short send verbs and rejects elapsed receipt as time before meeting',()=>{
 for(const q of ['我們一般協會不急著開，是會員大會的開會信十五天前就發了，會員晚一天才拿到，通知有沒有遲到？','一般協會會員大會十五天前信寄了，晚一天才拿到，沒急事。三件分答：何時發、從哪天算、晚到直接算通知無效嗎？']){
  const r=solve(q),a=r.socialNoticeTimelineContext.states.assembly;
  assert.equal(a.sent,15);assert.equal(a.received,null);assert.match(text(r,'會員（代表）大會'),/符合一般期限/);assert.doesNotMatch(text(r,'會員（代表）大會'),/前 1 日才收到/);
 }
 const x=solve('不是急的，一般協會會員大會十五天前信就寄了、十四天前才收到，要看寄信日期還是大家收到的日期？');
 assert.equal(x.socialNoticeTimelineContext.states.assembly.received,14);
});
test('preserves separate closed meeting record, sends and actual receipt of all participants',()=>{
 const a=solve('普通協會，請分五項：會員大會不急十五日前寄出，理事會不急七日前郵寄、六日才到，監事會也不急提前六日才寄，聯席會確有緊急事故，前一日全部出席人確實收到；另有會員大會已閉會，多久送紀錄？');
 assert.equal(a.socialNoticeTimelineContext.records,true);
 assert.match(text(a,'已閉會的會員（代表）大會紀錄'),/30 日內/);
 assert.match(text(a,'理事會'),/7 日發出.+符合一般期限/);
 assert.match(text(a,'監事會'),/6 日才發出.+未達/);
 assert.match(text(a,'理監事聯席會'),/可用緊急通知例外/);
 const b=solve('只更正臨時聯席會：前一日只是寄出，沒有確認任何實際送達，其餘場次不變，這樣還能用緊急例外嗎？',a);
 assert.match(text(b,'理監事聯席會'),/不能確認.+已送達/);
 assert.deepEqual(a.socialNoticeTimelineContext.states.supervisors,b.socialNoticeTimelineContext.states.supervisors);
 const c=solve('只有監事會現在還不知道通知寄出日期，原來其他場次不變。先答確定的。',b);
 assert.equal(c.socialNoticeTimelineContext.states.supervisors.sent,null);
 assert.equal(c.socialNoticeTimelineContext.states.board.sent,7);
});
test('short ordinary and urgent supervisor clause with corrected receipt',()=>{
 const a=solve('普通協會有兩場：非緊急理事會七日前寄、六天前到；緊急臨時監事會前一日只是寄出，還沒有核實送達。兩場夠嗎？');
 assert.match(text(a,'理事會'),/7 日發出.+符合一般期限/);
 assert.match(text(a,'監事會'),/目前還不能確認/);
 const b=solve('只更正監事會：是確有緊急事故，開會前一日每位應出席人員都已確實收到，理事會那場不變；這樣可以嗎？',a);
 assert.match(text(b,'監事會'),/可用緊急通知例外/);
 assert.equal(b.socialNoticeTimelineContext.states.board.sent,7);
});
