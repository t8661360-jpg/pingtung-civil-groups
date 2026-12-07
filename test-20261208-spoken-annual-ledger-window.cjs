const test=require('node:test'),a=require('node:assert/strict');
const {reportingPeriodFirst:f}=require('./association-finance-meeting-month');
const now=new Date('2026-12-07T22:10:00Z');
test('協會白話的年度收入支出不混今年，雙表以已結帳日及實際閉會日分流',()=>{
 const qs=[
 '我們普通協會五月開大會，要把上個年度的錢進來跟花出去列一張。這張要不要連今年一到四月的錢也加進去？',
 '我們一般協會想列去年收了多少又花了多少，能不能把今年的數一起算進去？',
 '我們普通協會五月開會員大會，要交去年收支決算，也要報今年一至四月的實際收支。兩張分別從何時到何時、三月底到底是哪一張編的期限、會議紀錄另幾天送？'
 ];
 for(const q of qs)a.match(f(q,now)?.summary??'',/去年1月1日至12月31日；屬於今年的收入與支出不併/);
 a.match(JSON.stringify(f(qs[2],now).steps),/若已結帳到4月30日.*今年1月1日至4月30日.*終了後三個月內.*實際閉會後30日/);
 for(const q of [
 qs[0].replace('普通協會','普通合作社'),
 qs[0].replace('普通協會','國際性社會團體協會'),
 '我們一般協會去年收了多少又花了多少，縣府補助核銷，可不可以把今年入帳的補助加進去？'
 ])a.doesNotMatch(f(q,now)?.title??'',/去年的決算不合併今年款項/);
});
