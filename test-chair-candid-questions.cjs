const a=require('node:assert/strict'), {route:r}=require('./chair-candid-questions');
for(const q of ['理事長改選啊，要怎麼辦啊？','我們理事長要換人了，接下來怎麼做？']){
 const x=r(q);a.equal(x.choices.length,2);a.match(r(x.choices[0].question).summary,/理事依規定選出理事長/);a.match(r(x.choices[1].question).steps[0][1],/不足六個月/);
}
for(const q of ['會員大會理事長不召開會議要怎麼辦？','一般協會的理事長一直不開會員大會，我們會員能怎麼辦？']){
 const x=r(q);a.match(x.summary,/五分之一/);a.match(x.steps[0][1],/雙掛號.*30 日內.*指定一位理事/);
}
const x=r('我們是一般協會，理事長任期快滿了想改選，但他一直不開會員大會。會員怎麼讓大會開成、之後誰選理事長？');a.equal(x.steps.length,3);a.match(x.summary,/大會選理監事，理事長原則上由理事互選/);
const y=r('另外問，不是一般協會，是普通合作社。理事會主席不召開社員大會，社員能自己辦嗎，主席要由誰改選？');a.match(y.steps[0][1],/四分之一.*10 日/);a.match(y.summary,/理事互選/);
for(const q of ['協會理事長不開理事會，理事有過半數想請求召開怎麼辦？','協會新理事長換了，怎麼變更用印和銀行帳戶？','商業同業公會理事長不開會員大會，任期快滿怎麼改選？','更正，不是要換屆，是理事長任期還沒滿自己辭了。還是要開會員大會選嗎？'])a.equal(r(q),null,q);
console.log('Chair colloquial equivalents, eligibility paths, and distinct member-meeting rules passed');

const c=["我們是已登記的社團法人，理事長一直不開會員大會，100個會員有12位想提出書面請求，可以嗎？","我們是社團法人，理事長一直不開會員大會，收到會員書面連署一個月了，能向法院聲請許可嗎？","我們協會只有縣府立案、還沒辦法院法人登記，理事長不開會員大會，100個會員有12位可以要求開會嗎？","已完成法院法人登記的協會，理事長任期快滿了想改選卻一直不開會員大會，會員怎麼促成，誰選理事長？","一般協會的理事長一直不開會員大會，我們會員能怎麼辦？"];
for(const i of [0,1,3]) {const x=r(c[i]);a.match(x.summary,/十分之一/);a.match(x.summary,/一個月內.*法院/);a.doesNotMatch(x.summary,/五分之一/);a.ok(x.refs.some(f=>f.source.includes('B0000001&flno=51')));}
{const x=r(c[2]);a.match(x.summary,/五分之一/);a.doesNotMatch(x.summary,/十分之一/);a.ok(x.steps[0][1].includes('30 日內'));}
a.match(r(c[4]).summary,/五分之一.*十分之一/);

a.match(r(c[0]).summary,/至少需要 10 位.*已達門檻/);
a.match(r(c[2]).summary,/至少需要 20 位.*尚未達門檻/);
