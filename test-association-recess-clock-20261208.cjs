'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./association-closed-records-and-notice');
test('same assembly recess does not start reporting, literal and colloquial',()=>{
 for(const q of ['一般協會的會員大會只是休會，還沒閉會，下禮拜繼續同一場。大會紀錄的三十天開始算了嗎？','我們協會大會開到一半先喊停，下週原班人馬接下去，紀錄現在就得送縣府喔？','一般協會大會本來說閉會，我說錯，是同一場先休息改天續開，還沒散會。送會議紀錄那個期限從今天算嗎？'])
  assert.match(route(q).summary,/30 日報備期限還沒開始算/);
});
test('annual compilation does not follow the meeting clock',()=>{
 const a=route('協會會員大會開一半就休會，下週同一場續開；請問大會紀錄何時報、去年決算原本的編製期限會跟著往後嗎？');
 assert.match(a.summary,/還沒開始算/);assert.match(a.summary,/不會延後這個編製期限/);
});
test('correction to formal closure flips only the meeting clock and separates an unvoted decision',()=>{
 const a=route('一般協會的會員大會只是休會，還沒閉會；紀錄三十天開始算了嗎？');
 const b=route('更正：同一場剛剛確實正式閉會了；決算仍沒表決，兩個送件怎麼分？',a.closedRecordNoticeContext);
 assert.match(b.summary,/實際閉會起算/);assert.match(b.summary,/尚未表決/);assert.doesNotMatch(b.summary,/還沒開始算/);
 const c=route('更正：同一場仍未正式閉會，又休會。紀錄期限呢？',b.closedRecordNoticeContext);
 assert.match(c.summary,/還沒開始算/);
});
test('out of scope, unknown organization, new question, and ordinary closed contrast remain on existing paths',()=>{
 for(const q of ['商業同業公會會員大會只是休會，紀錄期限開始算了嗎？','我們的會員大會只是休會，還沒閉會，紀錄期限開始算了嗎？','一般協會的會員大會已正式閉會，下週不是續開，只是整理這次的會議紀錄。報備幾天內？','另問，一般協會理事會紀錄何時報？','協會會員大會只是休會，紀錄還沒報；去年決算要用哪種附件？'])
  assert.equal(route(q,{assemblyRecess:true}),null,q);
});
