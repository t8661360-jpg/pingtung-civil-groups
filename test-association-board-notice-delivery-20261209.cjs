const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./association-rescheduled-notice.js');
test('board notice and meeting dates are separate, even on correction',()=>{
 const plain='一般協會非緊急的理事會12月22日開會，12月17日通知理事，符合七日前通知嗎？';
 for(const q of [plain,'我們協會不是要開會員大會，是理事們12月22日碰面，12月17日才把時間地點跟議程告知大家，沒有什麼急事，夠早沒？','12月17日是通知日，不是開會日。開會是12月22日，一般協會，開一般理事會、沒有緊急事故，有滿七天嗎？'])a.match(route(q)?.summary??'',/開會日是 12月22日.*通知日是 12月17日.*相差 5 天.*少 2 天/,q);
 const combined=route(plain+'例行理事會的會議紀錄要報縣府嗎？');
 a.match(combined.steps.at(-1)[1],/原則|留存/);
 const fix=route('更正上一題，只改成確因緊急事故召集臨時理事會，12月17日已送達，會議日期和議案不變，這樣通知呢？',combined.noticeContext);
 a.match(fix.summary,/12月22日.*12月17日.*符合緊急/);a.match(fix.steps.at(-1)[1],/留存/);
 a.match(route(plain.replace('12月17日','12月15日')).summary,/相差 7 天.*符合七日前/);
 a.equal(route(plain.replace('一般協會','商業同業公會')),null);
});
