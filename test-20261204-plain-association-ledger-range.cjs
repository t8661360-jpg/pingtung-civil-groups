const {test}=require('node:test'),a=require('node:assert/strict');
const {reportingPeriodFirst:r}=require('./association-finance-meeting-month');
const now=new Date('2026-12-04T04:00:00Z');
const annual='一般協會去年收支報表是1月1日到12月31日嗎？';
test('plain annual receipt questions, negated lookup and related interim',()=>{
 for(const q of [annual,'我們協會去年那張收入跟支出，是不是從一月第一天寫到年底？','收支是去年的，我不是要找協會名字，也不是要問今年那幾個月；一般協會應該填哪一段？'])a.match(r(q,now).summary,/1月1日至12月31日.*不以開會日/);
 a.match(r(annual+'跟今年的期中帳能一起填嗎？',now).summary,/不要與今年期中收支併成同一張.*確定已結帳/);
 a.match(r('更正，不是去年的，是今年已結到4月底的期中收支，1月1日到4月30日嗎？能取代上一年度決算嗎？',now,true).summary,/已結到4月30日.*1月1日至4月30日.*不取代/);
});
test('do not silently equate explicit year to a conflicting last year or hijack lookup',()=>{
 a.match(r('2026的頭一天到最後一天都算在一般協會去年那張決算嗎、是開會日結束還是年底算完？',now).summary,/2026年.*「去年」不同.*確認/);
 a.equal(r('我想查屏東市有幾個一般協會？',now,true),null);
 a.equal(r(annual.replace('一般協會','商業同業公會'),now,true),null);
 a.doesNotMatch(r('更正，這次只報今年期中，4月底還沒結帳，可以寫到4月30日嗎？',now,true)?.summary||'',/已結到4月30日/);
});
