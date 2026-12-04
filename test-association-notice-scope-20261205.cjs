'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const f=require('./association-notice-dispatch-delivery.js').ordinaryAssemblyNoticeOrganization;
test('negative society and meeting are removed together, keeping 15 days for the corrected assembly',()=>{
 const a=f('更正，不是普通合作社社員大會，是一般協會定期會員大會。原則提前幾天通知，不能再用合作社七日吧？');assert.match(a.summary,/一般協會會員大會通常在開會十五日前/);
});
test('cooperative collloquial question with negative credit cooperative retains written notice',()=>{
 const a=f('我們不是信合社，是普通合作社。年會要開了，要早多少天告知社員？用嘴巴說就算嗎？');assert.match(a.summary,/七日前以書面通知社員/);
});
test('actual mixed entity finance question remains in the finance path',()=>{
 assert.equal(f('一般協會會員大會和普通合作社社員大會，兩邊通知提前幾天，去年決算何時書面報備？'),null);
});
test('routine supervisor meeting cannot use the emergency one-day exception',()=>{
 const a=f('一般協會是定期監事會，不是緊急臨時會。今天才寄通知，明天開會能不能套用前一日送達的例外？');assert.match(a.summary,/不能套用前一日送達.*七日前/);
});
test('when asked, preserve the separate supervisors meeting minutes rules',()=>{
 const a=f('一般協會的定期監事會只提前一天寄通知，沒有緊急事故。能不能開、應提前多久、事後的紀錄要不要30天內一併報主管機關？');assert.match(JSON.stringify(a.steps),/不是一律在30日內報/);
});
test('actual urgent receipt can qualify; a sent notice alone does not',()=>{
 const a='一般協會確因緊急事故召集臨時監事會，通知已在開會前一日確實送達所有應出席人，不是只寄出。能不能適用通知例外？';
 assert.match(f(a).summary,/可以適用/);
 assert.doesNotMatch(f(a.replace('確實送達所有應出席人，不是只寄出','寄出還沒有送達')).summary,/可以適用/);
});
test('an explicitly rejected regular supervisory meeting does not negate a known urgent exception',()=>{
 assert.match(f('更正，不是定期監事會，而是一般協會因緊急事故召集臨時監事會，開會前一日確實送達全體應出席者，能用例外嗎？').summary,/可以適用/);
});
test('explicit single supervisor route does not suppress a parallel board question',()=>{
 assert.equal(f('一般協會定期監事會和理事會都只提前一天通知，會議紀錄怎麼處理？'),null);
});
