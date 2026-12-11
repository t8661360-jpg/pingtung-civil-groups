const {test}=require('node:test'),a=require('node:assert/strict');
const {route:f}=require('./board-vacancy-seats.js');
test('departure before a vote does not preserve five attendance entries',()=>{
 for(const q of [
  '一般協會理事會在任理事9人，開會5人親到，表決前1人離席僅4人，3票同意，普通決議有效嗎？',
  '一般協會九個理事，五個先來開理事會，投票前出去一個剩四個，三個說好，這案算過了嗎？',
  '三票贊成，當下只剩四位在場，本來有五位親到，九名都在任；不是會員大會，是一般協會理事會，有沒有過？',
  '一般協會理事會9人在任5人親到，正式表決前走一個剩4、3票贊成。能過嗎、可以用另一位理事書面委託補嗎？',
 ]){
  const r=f(q);a.match(r?.summary??'',/應出席 9.*本次 4.*未達成會/);a.match(JSON.stringify(r.steps),/清查出席人數動議/);
 }
});
test('ask only about unresolved actual attendance; observe explicit correction',()=>{
 const a1=f('一般協會理事會9名都在任、開場5人親到，表決前有人離席，3票贊成，決議有效嗎？');
 a.match(a1?.summary??'',/請問表決當時有幾位/);
 const a2=f('更正，那一位沒有離開；一樣是一般協會理事會9人，從頭到尾都5位，三位贊成，普通案有通過嗎？',a1.boardSeatContext);
 a.match(a2?.summary??'',/本次 5.*3 票達到/);
 a.equal(f('換題，普通合作社社員大會全體30，15人出席。',a2.boardSeatContext),null);
});
