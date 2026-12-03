const a=require('node:assert/strict'),{reportingPeriodFirst:r}=require('./association-finance-meeting-month.js');
const now=new Date('2026-12-03T08:00:00+08:00'),ans=q=>{const x=r(q,now);return [x?.summary,...(x?.steps??[])].flat().join(' ')};
const original='我是一般協會，5月開會員大會，今年到四月底都沒結帳，去年收支仍填到12月底嗎？今年這份要先填到哪天，法定報備多久？';
for(const s of [original,'一般協會五月開會員大會，去年財報從一到十二月，今年到4月底還沒有結帳，今年收支那張要列哪天？','普通協會去年決算一到十二月；本年度截至四月底仍未完成結帳，今年的實際收支表寫到哪天？']){
 const t=ans(s);
 a.match(t,/1月1日至12月31日/);a.match(t,/最後確實結帳|最近(?:確實)?已結帳|尚未結帳/);a.doesNotMatch(t,/題述帳已結到|今年可另列.*4月底/);
}
a.match(ans(original),/閉會後30日內.*不是期中表/);
const hypothetical=ans('一般協會5月開會員大會，去年財報從一到十二月嗎？今年截至4月底的收支要怎麼列？');
a.doesNotMatch(hypothetical,/題述帳已結到|按你已確認/);
const co=r('普通合作社五月開社員大會，去年收支一到十二月，今年到四月底都沒結帳，要怎麼填？',now);a.equal(co,null);
