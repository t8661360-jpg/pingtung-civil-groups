const a=require('node:assert/strict');const t=require('node:test');const {proxyRoute:f}=require('./meeting-proxy-by-organization');
const cases=[
'商業同業公會的會員大會，30位會員代表本人到場，另外16張不同代表的委託書，每個人只代一位，16張能都算出席嗎？',
'一樣是商業同業公會，現場30個正式代表，請人來代的有16份，都分給不同人，出席數能把16份全加進去嗎？',
'不是有人拿兩張，是商業同業公會30人親自來、16人請別人代到，每人各代一個，委託上限怎麼算？'];
t('commercial guild uses fifteen, even with equivalent conversational inputs',()=>{
 for(const q of cases){const r=f(q);a.match(r.summary,/不能把 16 份全算進去.*上限 15 人/);a.match(r.steps.flat().join(' '),/最多計 15 份/);}
});
t('ordinary association does not inherit the commercial guild cap',()=>{
 const r=f('換題：一般協會，不是商業同業公會。30個會員親自到場，16張各不相同的書面委託都給不同會員，能直接套公會的半數限制嗎？');
 a.match(r.summary,/不能把公會的總額上限套過來/);a.doesNotMatch(r.summary,/上限 15 人/);
});
