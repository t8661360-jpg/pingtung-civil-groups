'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const {socialBoardCounts:ask}=require('./representative-proxy-cap.js');
const cases=[
'一般協會單獨開理事會，有9個現任理事沒有缺額，到場4位正式理事另有1位候補理事列席。這樣已達出席門檻嗎？',
'協會九個理事就來了四個，另一位只是後補還沒接任，也沒缺額。今開的是理事會，能不能開始投票？',
'只到了4位現任理事，另外來1個還沒遞補的候補列席。可開嗎？一般協會理事會法定應到9席。',
'一般協會理事會只有4位正式理事到，9席沒有缺額，候補未接任。開不成的話到底要不要寫紀錄、之後才能另開嗎？',
'一般協會9席理事，只有4個正式理事，候補列席沒有遞補。能開嗎？若第5位正式理事後來才到，能不能把到場以前投的補簽成有效，現場紀錄怎麼寫？'
];
for(const q of cases)test(q,()=>{
 const a=ask(q);assert.equal(a?.boardAttendanceContext?.roster,9);assert.equal(a?.boardAttendanceContext?.actual,4);
 assert.match(a.summary,/至少 5 位/);assert.match(a.summary,/未達成會門檻/);
 if(q.includes('後來才到'))assert.match(a.steps.flat().join(''),/不能靠補簽或後到追認先前表決/);
});
test('a legally seated new director counts exactly once on correction',()=>{
 const prev=ask(cases[0]).boardAttendanceContext;
 const a=ask('更正，九席裡有一席已依法由候補完成遞補，這位新理事與另4位都是一開始親自到場，現在才準備表決。一般協會理事會能開嗎？',prev);
 assert.equal(a?.boardAttendanceContext?.roster,9);assert.equal(a?.boardAttendanceContext?.actual,5);assert.match(a.summary,/已達出席人數門檻/);
});
test('known attendance cannot supply a missing or disputed denominator',()=>{
 for(const q of [
  '一般協會理事會出席有4位正式理事，候補未接任可以開會嗎？',
  '一般協會理事會只有4位正式理事，候補未遞補。可以開始投票嗎？',
  '一般協會章程原訂9席理事但有缺額，現場4位理事、候補未遞補。可以開始投票嗎？',
  '另問普通合作社理事會九席，有四位在場，候補未接任可以開會嗎？'
 ])assert.notEqual(ask(q)?.boardAttendanceContext?.kind,'director-alternate',q);
});
