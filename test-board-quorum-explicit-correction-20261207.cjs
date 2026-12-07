'use strict';
const {test}=require('node:test');
const a=require('node:assert/strict');
const r=require('./representative-proxy-cap').socialBoardCounts;
test('一般協會定有九席、本人五位已達，不依委託數',()=>{
 const x=r('一般協會理事會定有9席，5位理事親自到場，另一人想請人用委託書代投。五位有沒有過半、委託能不能算？');
 a.match(x.summary,/9席至少要5人，5人本人出席已達/);
 a.equal(x.boardAttendanceContext.own,5);
});
test('口語九個理事來五個本人，替他投不算',()=>{
 const x=r('我們協會理事會九個理事來五個本人，另外一個找人替他投，人數是五還是六、夠不夠？');
 a.match(x.summary,/9席至少要5人，5人本人出席已達/);
 a.match(x.steps.flat().join(' '),/不能替缺席者簽到或投票/);
});
test('更正明示不是五而是四，不得以代理補成會',()=>{
 const x=r('更正普通協會九個理事不是五個親到，是四個親到加一張理事委託，能不能算五個開理事會？');
 a.match(x.summary,/未達.*至少要5人本人出席，只有4人/);
 a.equal(x.boardAttendanceContext.own,4);
});
test('會員大會、合作社、名額有空缺不被新口語規則誤判',()=>{
 a.equal(r('一般協會會員大會九位出席，其他會員可用委託書嗎？'),null);
 a.equal(r('普通合作社理事會九位，五個本人到、委託能算嗎？'),null);
 const x=r('一般協會理事會定有9席，但有空缺不知幾位，5位本人出席，另有一份委託，達過半嗎？');
 a.doesNotMatch(x?.summary??'',/9席至少要5人/);
});
