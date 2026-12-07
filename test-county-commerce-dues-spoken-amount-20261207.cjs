'use strict';
const {test}=require('node:test');
const a=require('node:assert/strict');
const r=require('./local-commercial-guild-enrolment').countyCommerceDues;
test('一萬二是12000、最低一萬是10000，不可收超額',()=>{
 for(const q of ['屏東縣商業會的公司直接會員，常年會費一萬二，最低團體會員一萬元，是否可收？','屏東縣商業會直接公司會員的常年會費想收一萬二，最低團體會費是一萬元，可不可以？','屏東縣商業會直接公司會員的常年會費想收1萬2元，最低團體會員1萬元，這樣可以嗎？']){
 const x=r(q); a.match(x.summary,/不能.*10000 元.*12000 元/);
 }
});
test('同額不超、最低未知不猜',()=>{
 const x=r('屏東縣商業會直接公司會員常年會費一萬元，最低團體會員也一萬元，不是一萬二，這樣有超過嗎？');
 a.match(x.summary,/沒有高過 10000 元上限.*核對.*章程/);
 const u=r('我們是屏東縣商業會的公司直接會員，想繳常年會費一萬元，團體會員最低還沒查，現在可以直接判斷嗎？');
 a.doesNotMatch(u.summary,/照題述金額|不能。依題述/);
});
