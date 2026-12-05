'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const {associationDirectorResignationDenominator:answer}=require('./chair-candid-questions.js');
test('ordinary association: written resignation not yet approved counts in required attendance, not actual attendance when absent',()=>{
 const outputs=[
  '我們是一般協會，理事自己書面辭職，理事會尚未議決准辭，他可以立刻退出、不算在理事會應到人數裡嗎？',
  '協會的理事把辭呈放我桌上，董事那場還沒有答應，開會算要到幾個人時能先把他扣掉嗎？是協會理事不是公司董事。',
  '算這次理事會應出席時，可以把這位先扣掉嗎？協會的理事有交書面，還沒有開理事會決定是否准他辭。',
  '一般協會，一位理事有書面辭職，理事會還沒准。他先不來開會，應到算他嗎？是不是該由監事會准，會員大會還要不要報告？'];
 for(const q of outputs){const a=answer(q);assert.match(a.summary,/應列入理事會應出席人數/);assert.match(a.summary,/不能把他算成實到/);}
 assert.match(JSON.stringify(answer(outputs[3]).steps),/不能以大會報告代替准辭/);
 const accepted=answer('更正：一般協會同一位理事的書面辭職，理事會已經議決准辭。現在這位算不算應到？還需要跟會員大會報告嗎？');
 assert.match(accepted.summary,/原理事不再列入應到/);
 assert.match(JSON.stringify(accepted.steps),/不是等大會報告才解任/);
 for(const q of ['合作社不是一般協會。理事書面辭職，理事會還沒准，算應到嗎？','協會，理事書面辭職，尚不確定會議是否同意，還算應到嗎？','商業同業公會的理事書面辭職還沒准，應到幾人？','一般協會理事長書面辭職，理事會還沒准，算應到嗎？'])assert.equal(answer(q),null);
});
