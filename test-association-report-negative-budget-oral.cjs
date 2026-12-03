const {test}=require('node:test'),a=require('node:assert/strict');
const {reportingPeriodFirst:f}=require('./association-finance-meeting-month.js');
const src='我不是問年度預算，是一般協會，我們去年決算要審、今年到5月底期中收支要說明，6月的帳還沒關，報表各填哪天到哪天？';
test('quoted budget is not the actual topic',()=>{for(const q of [src,src.replace('不是問年度預算','不是在問年度預算'),src.replace('不是問年度預算','先不談今年的年度預算')]){const r=f(q);a.match(r.summary,/去年1月1日至12月31日.*今年1月1日至5月底/);a.doesNotMatch(r.summary,/至6月底/);}});
test('other wording with forecast removed keeps the correct ending month',()=>{const r=f('我不是在問今年的預算，是我們協會的期中表到3月底和去年的決算，要填哪段？');a.match(r.summary,/去年1月1日至12月31日.*今年1月1日至3月底/);});
test('an unclosed ledger is not a requested target month',()=>{const r=f('另問一般協會的會員大會5月開，今年期中收支帳還沒結、去年決算一起看，要填到5月底嗎？');a.match(r.summary,/最近確實已結帳.*不以開會月份/);a.doesNotMatch(r.summary,/至5月底/);});
test('a genuine budget question does not look like interim reporting',()=>{a.equal(f('一般協會，想寫今年年度預算和去年決算，今年的費用還沒發生。不同表哪時候報備？'),null);});
