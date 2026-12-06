const {test}=require('node:test'),assert=require('node:assert/strict');
const {socialNoticeTimeline}=require('./association-notice-dispatch-delivery.js');
const route=(q,c)=>{const x=socialNoticeTimeline(q,c?.socialNoticeTimelineContext);assert.ok(x,q);return x;};
const section=(r,k)=>r.steps.find(x=>x[0]===k)?.[1]||'';
test('spoken all recipients and negated meeting day both use affirmative prior-day fact',()=>{
 for(const q of [
 '一般協會真的有急事才要臨時開監事會，開會前一天每個該來的人都拿到通知，這樣有過嗎？',
 '普通協會臨時監事會，確有緊急事故。通知不是開會當天才收到，開會前一日各位應出席者已確實收到，能用緊急例外嗎？']){
  const a=section(route(q),'監事會');
  assert.match(a,/前 1 日收到.+可用緊急通知例外/);
  assert.doesNotMatch(a,/當天才送達，未符合/);
 }
});
test('one corrected meeting preserves previous closed assembly and ordinary dispatch',()=>{
 const a=route('普通協會：甲新理事會會前七天發出通知、前五日才收到；乙監事會因緊急事故召開，開會當天才收到；丙前次會員大會已閉會紀錄要多久報？');
 assert.match(section(a,'監事會'),/當天才送達，未符合/);
 const b=route('只更正乙，新監事會在開會前一日，各位應出席者都確實收到通知。甲和丙不變。',a);
 assert.match(section(b,'監事會'),/前 1 日收到.+可用緊急通知例外/);
 for(const k of ['理事會','已閉會的會員（代表）大會紀錄'])assert.equal(section(a,k),section(b,k));
});
test('a retracted actual receipt with no replacement does not reuse the old date',()=>{
 const a=route('一般協會有兩場：例行理事會會前七日寄出、五日收到；確因緊急事故召集的臨時監事會開會當天才收到，各自是否符合？');
 const b=route('只更正監事會：不是開會當天才收到，實際收件日還在查。其他不變。',a);
 assert.match(section(b,'監事會'),/還不能確認/);
 assert.doesNotMatch(section(b,'監事會'),/當天才送達，未符合/);
 assert.equal(section(a,'理事會'),section(b,'理事會'));
});
test('some attendees are not everybody; uncertain date and other body stay separate',()=>{
 const a=route('一般協會緊急事故臨時監事會開會前一日確定送達，但只有一位監事收到通知，符合緊急例外嗎？');
 assert.match(section(a,'監事會'),/還要確認是否已送達所有/);
 assert.equal(socialNoticeTimeline('普通合作社緊急監事會前一日送達通知可以嗎？'),null);
});
