const {test}=require('node:test'),a=require('node:assert/strict');
const {socialNoticeTimeline:raw}=require('./association-notice-dispatch-delivery.js');
const ask=(q,p)=>{const r=raw(q,p?.socialNoticeTimelineContext);a.ok(r,q);return r};
const sec=(r,k='監事會')=>r.steps.find(x=>x[0]===k)?.[1]??'';
const prefix='一般協會確有緊急事故，召集臨時監事會。';
test('uncertainty variants must not count as confirmed delivery',()=>{
 for(const token of ['目前無法核實','仍無從查證','承辦還沒核對','尚未能證實','仍未確認']){
  const r=ask(prefix+'通知是否於開會前一日送達各應出席者，'+token+'，可以用例外嗎？');
  a.match(sec(r),/還不能確認會前一日已送達/);
  a.doesNotMatch(sec(r),/你提供的是會前|可用緊急通知例外|還要先確認是否確有緊急事故/);
 }
});
test('actual affirmative receipt and retraction affect only the specified meeting',()=>{
 const r=ask('普通協會：甲前次會員大會已閉會紀錄要多久報；乙下次一般理事會會前七日寄出、會前五日才收到；丙臨時監事會確因緊急事故，已核實各應出席者於開會前一日收件。分開判斷可以嗎？');
 a.match(sec(r),/可用緊急通知例外/);
 const y=ask('只更正丙，那場緊急監事會「各應出席者開會前一日收件」的資料仍未查證，可用例外嗎？',r);
 a.match(sec(y),/還不能確認/);
 a.doesNotMatch(sec(y),/可用緊急通知例外/);
 const z=ask('只更正丙：已查證各應出席者都在開會前一日收件，可用例外嗎？',y);
 a.match(sec(z),/可用緊急通知例外/);
 for(const k of ['理事會','已閉會的會員（代表）大會紀錄']){a.equal(sec(y,k),sec(r,k));a.equal(sec(z,k),sec(r,k));}
});
test('receipt mentions do not establish attendance or cause',()=>{
 const r=ask(prefix+'只核實一位監事開會前一日收件，其他人不清楚。可以算符合例外嗎？');
 a.doesNotMatch(sec(r),/可用緊急通知例外/);
 const y=ask('一般協會臨時監事會，是否因緊急事故而召集還沒查證，已確實於開會前一日送達各應出席者，是否可用例外？');
 a.match(sec(y),/確認是否確有緊急事故/);
 a.doesNotMatch(sec(y),/可用緊急通知例外/);
});
test('a verified receipt remains separate from an unknown dispatch date and other bodies',()=>{
 const y=ask(prefix+'還沒查證哪一天寄出，但核實各位應出席者在開會前一日確實收到通知，是否可用例外？');
 a.match(sec(y),/可用緊急通知例外/);
 a.equal(raw('普通合作社臨時監事會確有緊急事故，還沒查證前一日是否送達各位，可以用例外嗎？'),null);
});
