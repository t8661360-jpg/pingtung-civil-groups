const {socialClosingForms:p}=require('./annual-finance-filing');
const t=require('node:test'),a=require('node:assert/strict');
const q='我們是一般協會，115年預算320萬，決算總收入剛好300萬，收支決算應選簡式還是完整表，要填哪一整年？';
const corrected='更正，同一個協會、同一年，預算其實290萬元，決算總收入301萬元。那要用哪一套表、填哪個期間、理事會最晚幾月編好？';
const late='我們一般協會要送115年度的帳，但116年3月底辦不成會員大會，能否先由理事監事審決、之後大會要不要追認、何時備查、會議紀錄幾天送？';
const all=r=>JSON.stringify(r.steps);
t('inclusive 300, separate budget, explicit year and next March 31',()=>{
 const r=p(q);a.match(r.summary,/300 萬元.*附件二/);
 a.match(all(r),/預算 320 萬元.*不是這次決算表式/);
 a.match(all(r),/115 年 1 月 1 日至 12 月 31 日.*116 年 3 月 31 日前/);
});
t('one-condition follow-up refreshes the amount, not the prior year',()=>{
 const r=p(corrected,p(q).annualFinanceContext);a.match(r.summary,/301 萬元.*附件一/);
 a.match(all(r),/預算 290 萬元.*115 年 1 月 1 日.*116 年 3 月 31 日前/);
 a.match(p(q.replace('300萬','299萬')).summary,/附件二/);a.match(p(q.replace('300萬','3,000,001元')).summary,/附件一/);
});
t('delayed meeting has independent drafting, formal approval and minutes clocks',()=>{
 const r=p(late);a.match(r.summary,/大會追認.*三月底/);
 a.match(all(r),/115 年.*116 年 3 月 31 日前.*聯席會議.*追認後.*閉會後 30 日/);
 const mixed=p(q+'大會延期，會議紀錄何時送，含地址收據能貼群組嗎？');a.match(all(mixed),/群組不貼含個資的原始收據/);
});
t('approximate and comparative amounts require exact confirmation; unrelated groups, period-only, new topic and mixed subsidy stay out',()=>{
 a.match(p(q.replace('剛好300萬','約300萬')).summary,/先用已結帳/);
 a.match(p(q.replace('剛好300萬','299萬到301萬')).summary,/先用已結帳/);
 for(const x of [q.replace('一般協會','商業同業公會'),q.replace('一般協會','國際性社會團體'),q+'還想問政府補助核銷', '一般協會五月開會員大會，收支報表要填到幾月？','換題，115年預算290萬，決算總收入301萬，要用哪一套表？'])a.equal(p(x,p(q).annualFinanceContext),null);
});
