const {test}=require('node:test'),a=require('node:assert/strict');
const {socialNoticeTimeline:raw}=require('./association-notice-dispatch-delivery.js');
const ask=(q,p)=>{const r=raw(q,p?.socialNoticeTimelineContext);a.ok(r,q);return r};
const sec=(r,k='監事會')=>r.steps.find(x=>x[0]===k)?.[1]??'';
const prefix='一般協會確因緊急事故召開臨時監事會。';
const checks=[
 '通知是否在開會前一日送達各應出席者，目前無法確認。可以認定符合緊急通知例外嗎？',
 '不知道各位應出席者是否真在開會前一日拿到通知，可以先當有符合嗎？',
 '不是說有人確定在會前一天拿到通知，是連那天有沒有人拿到也還沒弄清楚。能先認定有符合嗎？',
 '是否已在開會前一日送達所有監事，還在核對。可以判例外成立嗎？'
];
test('inverted and colloquial uncertainty must not turn into prior-day proof',()=>{
 for(const q of checks){
  const ans=sec(ask(prefix+q));
  a.match(ans,/目前還不能確認會前一日已送達/);
  a.doesNotMatch(ans,/你提供的是會前|可用緊急通知例外|先確認是否確有緊急事故/);
 }
});
test('uncertain recipients do not imply uncertain emergency; request only verified delivery',()=>{
 const r=ask('一般協會，甲下次一般理事會會前七日寄出、五日收到，乙監事會確因緊急事故臨時開，通知不確定有沒有送到所有人，丙前次會員大會已閉會紀錄要多久報？');
 a.match(sec(r),/請核對實際送達日，以及是否已送達各應出席者/);
 a.doesNotMatch(sec(r),/先確認是否確有緊急事故/);
 a.match(sec(r,'理事會'),/符合一般期限/);
 a.match(sec(r,'已閉會的會員（代表）大會紀錄'),/30 日/);
 const y=ask('只更正乙，監事會已核對所有應出席者都在開會前一日確實收到通知。其他不變。',r);
 a.match(sec(y),/可用緊急通知例外/);
 for(const k of ['理事會','已閉會的會員（代表）大會紀錄'])a.equal(sec(r,k),sec(y,k));
});
test('unknown emergency cause is a different question from unknown delivery',()=>{
 const r=ask('一般協會臨時監事會，是否因緊急事故仍不清楚。開會前一日各位應出席者已確實收到通知，可以用緊急例外嗎？');
 a.match(sec(r),/先確認是否確有緊急事故/);
 a.doesNotMatch(sec(r),/可用緊急通知例外/);
});
test('ordinary dispatch date, definite late receipt and another body remain distinct',()=>{
 const r=ask('一般協會：理事會會前七日確實寄出，會前五日才收到；確因緊急事故召集臨時監事會，開會當天才收到；兩場各自是否符合？');
 a.match(sec(r),/當天才送達，未符合/);a.match(sec(r,'理事會'),/符合一般期限/);
 a.equal(raw('普通合作社緊急事故臨時監事會是否在開會前一日送達目前不確定，可以用例外嗎？'),null);
});
test('unknown dispatch does not suppress affirmative verified delivery in a separate clause',()=>{
 const r=ask(prefix+'不知道何時寄出，但各位應出席者在開會前一日都已確實收到通知，可以用緊急例外嗎？');
 a.match(sec(r),/可用緊急通知例外/);
});
