const assert=require('node:assert/strict');
const {route}=require('./budget-approval-stages');
const txt=x=>[x.summary,...x.steps.flat()].join('\n');
const q='如果理事會人數不夠開不成，但是要報預算，可以先送嗎？';
const a=route(q);
assert.equal(a.choices.length,3);
for(const [k,re] of [['assoc',/不能把預算當已通過送縣府/],['guild',/先報主管機關/],['coop',/不適用一般協會/]]){
 const s=route('櫃檯確認預算團體:'+k,a.budgetApprovalContext);
 assert.match(s.summary,re);
 assert.equal(route(q,s.budgetApprovalContext).choices.length,3);
}
const b=route('我們是一般協會不是工會，會員大會暫時開不成；前一天理事會也沒過半，只有監事看過。可不可以先執行、先送縣府，再等大會補追認？',a.budgetApprovalContext);
assert.match(b.summary,/理事會沒開成/);
const x=route('預算月底要送，協會先有理事會和監事會合法通過，但大會臨時取消。錢能先按這份用嗎？新會期大會還沒追認，可不可以當已通過預算送件？這跟報備開會紀錄是同一件嗎？');
assert.match(x.summary,/待大會追認後才報備查/);
assert.match(txt(x),/閉會後30日/);
assert.match(route('如果後來大會不同意呢？',x.budgetApprovalContext).summary,/不能當作已通過/);
assert.equal(route('如果後來大會不同意呢？'),null);
const onlyBoard=route('今年預算已經有理事會決議但監事沒開，大會排下月，能否先把預算報成已通過？');
assert.doesNotMatch(onlyBoard.summary,/理事會沒開成/);
const y=route('更正，不是一般社會團體，是商業同業公會。預決算碰到代表大會改期，能不能在沒有會議紀錄時先送？');
assert.match(txt(y),/於5月底前/);
assert.match(txt(route('那目前已過原先公告日期，備查期限是從哪天算？',y.budgetApprovalContext)),/不是把預算或決算的期限都起算於改期後/);
assert.match(route('更正，我問的是普通合作社，不是協會。理事會沒過半，能不能先讓社員大會通過它的預算、順便報上去？').summary,/普通合作社不適用/);
for(const q of ['商業同業公會要申請購買不動產，應該開會員大會還是理監事聯席會？','一般協會今年已在會員大會通過預算，只想問年度表格式、要附幾份？','工會年度預算沒先過大會，是否可以先報備？']) assert.equal(route(q),null,q);
console.log('預算報送、分團體、追認、選項與反例通過');

for(const question of ['年度工作計畫要送縣府嗎','協會的年度工作計畫跟收支預算表需要報主管機關備查嗎','請問社會團體的年度工作計劃什麼時候送縣政府？']){
 const result=route(question);
 assert.match(result.summary,/大會通過後，再報主管機關備查/);
 assert.match(txt(result),/開始前編.*三個月內編上年度工作報告/);
 assert.match(txt(result),/追認後，再報/);
 assert.equal(result.refs[0].source.endsWith('flno=11'),true);
}
for(const question of ['商業同業公會的年度工作計畫要送縣府嗎','合作社年度工作計畫要送縣府嗎','協會年度工作計畫要送縣府嗎？另外理事反對可否罷免？','會計年度決算何時報縣府？'])assert.equal(route(question),null,question);
