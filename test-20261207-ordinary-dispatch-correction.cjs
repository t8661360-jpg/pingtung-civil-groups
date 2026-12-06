const {test}=require('node:test'),a=require('node:assert/strict');
const {socialNoticeTimeline:raw}=require('./association-notice-dispatch-delivery.js');
const ask=(q,p)=>{const r=raw(q,p?.socialNoticeTimelineContext);a.ok(r,q);return r};
const sec=(r,k)=>r.steps.find(x=>x[0]===k)?.[1]??'';
const base='普通協會：甲下次理事會，會前七日發出通知、前五日才收到；乙前次會員大會已閉會，紀錄幾天內報？';
test('ordinary signal retracts seven days even when the speaker uses both 前 markers',()=>{
  for(const phrase of ['不是會前七日前寄，是會前六天才發，','並非七日前寄出，開會前六日才寄出，','不是提前七天寄發，而是開會前六天才發出，']){
    const r=ask('一般協會下次一般理事會'+phrase+'開會前五日才收到，期限夠嗎？');
    a.match(sec(r,'理事會'),/會前 6 日才發出，未達/);
    a.doesNotMatch(sec(r,'理事會'),/會前 7 日發出，按發送時點符合/);
  }
});
test('changing dispatch retains independent previous assembly record',()=>{
 const x=ask(base);
 for(const phrase of ['不是會前七日前寄，是會前六天才發，','不是開會前七日已經寄出，會前六日才寄發；']){
  const y=ask('只更正甲，下次理事會'+phrase+'其他不變。',x);
  a.match(sec(y,'理事會'),/會前 6 日才發出，未達/);
  a.equal(sec(y,'已閉會的會員（代表）大會紀錄'),sec(x,'已閉會的會員（代表）大會紀錄'));
  a.match(sec(y,'已閉會的會員（代表）大會紀錄'),/30 日/);
 }
});
test('say unknown instead of reusing a withdrawn ordinary dispatch date',()=>{
 const x=ask(base);
 const y=ask('只更正甲，下次理事會不是會前七日前寄，寄出日還在查。',x);
 a.doesNotMatch(sec(y,'理事會'),/會前 7 日發出，按發送時點符合|未達一般 7 日/);
 a.match(sec(y,'理事會'),/請確認實際何時發出/);
});
test('a nonretracted separate earlier dispatch and prior-day urgent receipt are unchanged',()=>{
 const x=ask('普通協會：甲下次理事會開會前七日已寄出，後來會前五日才收到；乙臨時監事會確因緊急事故，開會前一日各位應出席者已確實收到；各自是否符合？');
 a.match(sec(x,'理事會'),/會前 7 日發出，按發送時點符合/);
 a.match(sec(x,'監事會'),/可用緊急通知例外/);
 a.equal(raw('普通合作社的理事會通知不是會前七日前寄，會前六天才發，期限夠嗎？'),null);
});
