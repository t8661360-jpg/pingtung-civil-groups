const {test}=require('node:test'),a=require('node:assert/strict'),m=require('./association-finance-meeting-month');
test('混合年度報表問法能使用已確認的期中截止，但不推定未結月份',()=>{
 const f=q=>JSON.stringify(m.reportingPeriodFirst(q));
 const q='一般協會今年結帳做到三月底，四月底還沒結，五月開會員大會，是要列上年度還是這年、最近一期到哪、財報通過後跟會議紀錄同時報嗎？';
 a.match(f(q),/今年期中表可列1月1日至3月31日/);
 a.match(f(q.replace('四月底還沒結','三月底還沒結')),/結帳日期互相牴觸/);
 a.doesNotMatch(f(q.replace('四月底還沒結','三月底還沒結')) ,/今年期中表可列1月1日至3月31日/);
 a.doesNotMatch(f(q.replace('結帳做到三月底','還沒結帳做到三月底')),/今年期中表可列1月1日至3月31日/);
});
