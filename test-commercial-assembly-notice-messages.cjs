'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),f=require('./chair-candid-questions.js').commercialAssemblyNoticeDelivery;
test('群組送出、尚未確認與逐一收到是三種不同事實',()=>{
 const q='我們商業同業公會有急事今天開臨時會員大會，Line群按了送出，沒人回、還不曉得誰看見或來得及到。可以算通知完直接開嗎？';
 assert.match(f(q).summary,/不能直接照緊急方式開/);
 assert.match(JSON.stringify(f(q).steps),/種類、時間、地點及議程/);
 const b='更正，是屏東縣商業同業公會的緊急臨時會員大會，所有應出席代表已逐一證實收到通知，並且能準時到會；可以同日嗎？';
 assert.match(f(b).summary,/同日可以/);
 const c='商業同業公會真緊急開臨時會員大會，通知沒確實送達，但是預估都能準時到，可以同日嗎？';
 assert.match(f(c).summary,/不能直接照緊急方式開/);
 const d='商業同業公會的真正緊急臨時會員大會，全體代表確實收到但不一定趕得上，能立即開嗎？';
 assert.match(f(d).summary,/不能直接照緊急方式開/);
 assert.equal(f('一般協會監事會，算不算可以當天通知？'),null);
});
