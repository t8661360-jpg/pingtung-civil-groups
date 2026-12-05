'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),{assemblyReceiptVersusMeeting:f}=require('./association-rescheduled-notice.js');
const q='一般協會會員大會定在12月20日，12月14日才送到開會通知，還要審今年決算。通知差幾天、這天可以做決議嗎、如果改期紀錄還是12月20日起算30天嗎？';
test('送達十二月十四日不是改成十四日開會',()=>{
 const a=f(q);assert.match(a.summary,/12月20日.*12月14日.*6 天.*少 9 天/);
 const steps=a.steps.flat().join(' ');
 assert.match(steps,/年度決算/);assert.match(steps,/實際閉會後 30 日/);assert.match(steps,/當天沒有開會，不從那天開始算/);
 const b=f('我們是一個普通協會，理監事是另外開，不是問理事會。要審上年度決算的會員大會是十二月二十日，十二月十四日大家才收通知，請問差幾天、該重發通知還是照開，以及紀錄哪天開始算報送？');
 assert.match(b.summary,/相差 6 天/);
});
test('更正通知日保留原會期，換題不沿用',()=>{
 const c=f(q).noticeContext;
 const b=f('更正，剛剛是同一個協會的會員大會，日期仍是12月20日，通知其實12月4日就送到了，決算議案不變，現在也要延期嗎？',c);
 assert.match(b.summary,/12月20日.*12月4日.*16 天.*符合/);
 assert.match(f('更正，同一場會員大會，通知其實12月5日就送到，來得及嗎？',c).summary,/相差 15 天.*符合/);
 assert.equal(f('換題，同一個協會通知其實12月4日就送到了，仍要延期嗎？',c),null);
});
test('不改真正改期、公會與未明會議，不猜日期',()=>{
 assert.equal(f(q.replace('一般協會','商業公會')),null);
 assert.equal(f(q.replace('會員大會定在','會員大會已改到')),null);
 assert.equal(f(q.replace('12月14日','12月31日')),null);
 assert.equal(f(q.replace('12月14日','12月32日')),null);
 assert.equal(f('另問普通協會12月20日開會、12月14日各人收到通知，我忘了叫什麼會。這樣有太晚嗎、如果要送紀錄又怎麼算？'),null);
 assert.equal(f(q+'另外要選舉補選'),null);
});
