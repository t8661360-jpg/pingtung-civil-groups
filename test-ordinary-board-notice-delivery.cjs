const test=require('node:test'),assert=require('node:assert/strict');
const {plainBoardNotice:f}=require('./meeting-kind-notice-review.js');
test('ordinary call wording, correction and joined duties',()=>{
 for(const q of ['一般協會依法召開理事會，非緊急，通知要在開會幾天前送達？','我們一般協會是理事開個平常會啦，不是急事，消息要提早幾天真的到手？','欸更正，不是會員大會，是一般協會理事會，也不是臨時緊急通知。幾天前？'])assert.match(f(q).summary,/開會7日前通知/);
 const a=f('一般協會的例行理事會通知要早幾天到，理事沒辦法來可否交委託，紀錄需每次30天報？');
 assert.match(a.summary,/開會7日前通知/);assert.match(JSON.stringify(a.steps),/不可委託.*自行留存/);
 assert.match(f('所以如果通知不足7天，也不是真的緊急，是不是該另訂日期？',a.noticeReviewContext).summary,/另訂/);
});
test('actual emergency, member assembly, cooperative and letter service stay out',()=>{
 for(const q of ['一般協會因緊急事故召集臨時理事會，開會前一日寄出但隔天才收到，來得及嗎？','換題：這是一般協會會員大會，沒有緊急事故，通常什麼時候通知會員？','普通合作社社員大會通常幾天前通知？','協會理事會拿到公文，通知是幾天前送達？','不是理事會，是會員大會，幾天前通知？'])assert.equal(f(q),null);
});

test('negative letter context and short ordinary-notice follow-up',()=>{
 const a=f('一般協會理事會例行通知，幾天前要到理事手上，會議紀錄要30日報嗎？不是公文簽收。');
 assert.match(a.summary,/7日前通知/);assert.match(JSON.stringify(a.steps),/自行留存/);
 const b=f('如果理事只在會前六天得知，不是急事。要換日期還是先表決留紀錄？',a.noticeReviewContext);
 assert.match(b.summary,/另訂/);assert.match(JSON.stringify(b.steps),/不.*當場表決/);
 const c=f('一般協會例行理事會，不是急事、會前六天才通知。能套用一天送達嗎、要另排嗎、未到的理事能委託其他人嗎？');
 assert.match(c.summary,/另訂/);assert.match(JSON.stringify(c.steps),/不可委託/);
 assert.equal(f('另問，這是縣府公文簽收，理事長不在。可請會計代領或代簽嗎？',a.noticeReviewContext),null);
 assert.equal(f('如果理事只在會前六天得知，這是真有緊急事故。要怎麼辦？',a.noticeReviewContext),null);
});
