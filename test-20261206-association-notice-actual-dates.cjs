const {test}=require('node:test'),assert=require('node:assert/strict');
const {socialNoticeTimeline:run}=require('./association-notice-dispatch-delivery');
const result=(q,p)=>{const x=run(q,p?.socialNoticeTimelineContext);assert.ok(x,q);return x;};
const output=(r,k)=>r.steps.find(([name])=>name===k)?.[1]||'';
test('理事會已實際寄出：七日前、開會前一週及明確否定緊急同義',()=>{
 for (const q of [
 '一般協會開例行理事會，七天前寄通知，五天前才收到。請問寄發期限有過嗎？',
 '我們普通協會那個平常開的理事會，開會前一週就把通知寄出去了，大家晚兩天才收到，算不算寄太晚？',
 '普通協會理事會並沒有緊急事故，不是臨時急事；會議前七天把通知寄出去，但前五天才收到。寄發的天數有符合嗎？',
 '平常是一般協會理事會開會。例行通知是在會前七日寄，會前五日才收到；另外前次會員大會已散會，紀錄從哪日算、幾日內報？']){
   assert.match(output(result(q),'理事會'),/所述會前 7 日發出.+符合一般期限/);
 }
});
test('監事會緊急且當日送達不符合；只更正乙不會清掉甲、丙',()=>{
 const q='名冊已審定，普通協會要分三件：甲例行理事會在會前七日發信、會前五日才收到。乙緊急事故監事會於前一天已經通知送達，兩個有無按期限、依據各是寄出或送達？丙上次會員大會已閉會，紀錄什麼時候開始，多少日內向什麼機關報？';
 const a=result(q);
 assert.match(output(a,'監事會'),/會前 1 日收到.+時點是在期限內.+還要確認/);
 const b=result('只更正乙不是前一天實際送達，而是前一天郵局寄出，開會當天才送到。甲和丙不變。乙可以用緊急例外嗎？',a);
 assert.match(output(b,'監事會'),/當天才送達，未符合/);
 assert.equal(output(b,'理事會'),output(a,'理事會'));
 assert.equal(output(b,'已閉會的會員（代表）大會紀錄'),output(a,'已閉會的會員（代表）大會紀錄'));
 assert.match(output(b,'已閉會的會員（代表）大會紀錄'),/30 日內/);
});
test('已閉會的紀錄與六日前寄的更正分開；換題不能承接',()=>{
 const a=result('普通協會例行理事會前七天寄通知、五天前收；另上次會員大會已閉會，紀錄幾天內向主管機關報？');
 const b=result('更正第一件：不是前七天寄，是會前六天才寄，還是例行理事會。上次會員大會紀錄那件不變。',a);
 assert.match(output(b,'理事會'),/6 日才發出，未達/);
 assert.match(output(b,'已閉會的會員（代表）大會紀錄'),/30 日內/);
 assert.equal(run('換題：普通合作社選舉異議怎麼提？',b.socialNoticeTimelineContext),null);
});
test('不知道實際送達跟開會當日收到不同',()=>{
 const a=result('換題：普通協會因確有緊急事故召開臨時監事會，會議前一天寄出通知，開會當天才收到，能用緊急通知例外嗎？');
 assert.match(output(a,'監事會'),/當天才送達，未符合/);
 const b=result('普通協會有兩場：非緊急理事會七日前寄、六天前到；緊急臨時監事會前一日只是寄出，還沒有核實送達。兩場夠嗎？');
 assert.match(output(b,'監事會'),/目前還不能確認/);
});
