const test=require('node:test'),assert=require('node:assert/strict'),{route,supervisorRescheduledNotice:f}=require('./meeting-notice-calendar');
const now=new Date('2026-12-04T11:20:00Z');
test('old scheduled day and newer abbreviated same-month day do not collapse',()=>{
 for(const q of ['我們是一般協會，監事會已通知下月12日，但要改到19日。最遲幾天前重發通知？','協會的監事們原本約下個月十二號，改十九號了，新的時間要提早幾日跟應出席的人說？','不是會員大會，是一般協會監事會。原排下月12號已發通知，改19號；不是緊急事故，幾日前要重新寄？','一般協會監事會原訂2027年1月12日，改到2027年1月19日；通知要幾日前公布？']){
  const r=route(q,now);assert.equal(r?.questionState?.focus,'supervisor-rescheduled-notice-date',q);assert.match(r.summary,/新會期 2027年1月19日.*2027年1月12日 或更早完成通知/,q);
 }
});
test('does not guess a revised day or change unrelated meeting/special rules',()=>{
 for(const q of ['一般協會監事會原本下月12日沒有改期，提前幾天通知？','一般協會監事會原訂下月12日，並非改到19日，通知提前幾天？','一般協會監事會有緊急事故，原本下月12日已通知改到19日，通知怎麼算？','普通合作社監事會已通知下月12日，改到19日，何時通知？','一般協會會員大會已通知下月12日，改到19日，何時通知？','一般協會監事會原排下月12日，改期但日期還沒確定，何時通知？','一般協會監事會已通知下月12日，改到19日，還要提交決算跟紀錄嗎？','一般協會理事會下月12日、監事會下月19日，兩場何時通知？'])assert.equal(f(q,now),null,q);
});

test('recognizes a spoken same-month shorthand without guessing the year',()=>{
 const r=route('我們這個一般協會喔，監事們原本約二月十六日，改廿三號。新的時間要早多少天跟大家說？',now);
 assert.match(r.summary,/新會期 2月23日.*補新會期的年份/);
});

test('a year-only answer retains the new day and rejects unrelated questions',()=>{
 const q=route('我們普通協會喔，監事們原本約二月十六日，改廿三號；新的時間要早多少天通知？',now);
 assert(q?.nextNoticeDate);
 const a=route('民國116年',now,q.nextNoticeDate);
 assert.match(a.summary,/2027年2月23日.*2027年2月16日/);
 assert.equal(route('換一題，合作社如何退社？',now,q.nextNoticeDate),null);
});
