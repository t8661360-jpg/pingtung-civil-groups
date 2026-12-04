const t=require('node:test'),a=require('node:assert/strict'),j=require('./association-ordinary-annual-accounts').jointRatification;
const txt=r=>JSON.stringify(r?.steps);
const initial='我們一般協會，理監事開在一起先過決算啦，會員大會還沒開，現在先給縣府算報備嗎？';
t('joint decision does not become membership ratification',()=>{
 for(const q of [initial,'一般協會會員大會延期，理事與監事聯席先表決通過決算，會員尚沒追認，能先寄備查嗎？']){const r=j(q);a.match(r.summary,/不等於.*不能先.*報備/);a.match(r.summary,/追認後再送/);}
});
t('preserve and change stage only by what meeting actually happened',()=>{
 const first=j(initial);
 const q='更正，大會不是已經通過，是理監事聯席先點頭，而且會員還沒追認，怎麼排？';
 const r=j(q,first.annualAccountsContext);a.match(r.summary,/不能先.*報備/);
 const yes=j('更正，大會確實後來已經追認了，只是漏送。我們還需要重開嗎，紀錄期限怎麼算？',r.annualAccountsContext);
 a.match(yes.summary,/已說明.*確實追認.*據實補送/);a.match(txt(yes),/不要倒填.*聯席會議紀錄原則自行留存.*實際閉會起.*30日/);
});
t('a hypothetical and another organization do not inherit approved status',()=>{
 const first=j(initial);
 const cooperative=j('另問，普通合作社監事先簽決算；社員大會未承認，跟協會先聯席通過一樣可以報嗎？',first.annualAccountsContext);
 a.match(cooperative.summary,/不能先.*不照一般協會.*承認後.*一個月/);a.ok(!cooperative.annualAccountsContext);
 for(const q of ['換題，通常理監事聯席應分開紀錄嗎？','我是一般協會，去年還要編決算嗎，五月大會要開？'])a.equal(j(q,first.annualAccountsContext),null);
 const maybe=j('那如果會員大會要追認，還沒追認，能先送決算嗎？',first.annualAccountsContext);a.doesNotMatch(maybe.summary,/你已說明.*確實追認/);
 const unknown=j('一般協會聯席先通過決算，可以提會員大會追認嗎？');a.ok(!unknown||!unknown.summary.includes('你已說明'));
});
t('explicit correction of approving body supersedes the previous joint context',()=>{
 const initialReply=j(initial);
 const sole=j('更正，只有理事會先通過，監事沒有開會；下次會員大會未開、是否還要監事審、理事會紀錄須三十日、可以先給縣府、會計三月底都同一天嗎？',initialReply.annualAccountsContext);
 a.match(sole.summary,/只有理事會通過.*先完成監事會審核.*追認後才報備/);
 a.match(txt(sole),/自行留存.*實際閉會起.*30日/);
 const later=j('補充，確實是聯席已通過，之後會員大會也已正式追認，漏送年度決算和會員大會紀錄，先補哪份、從哪天算三十日、可否倒填、要不要重開？',sole.annualAccountsContext);
 a.match(later.summary,/確實追認.*據實補送/);
 a.match(j('更正，會員大會還沒有正式追認，只有聯席先通過，能報備嗎？',later.annualAccountsContext).summary,/不能先/);
});
