const assert=require('node:assert/strict'),{route:r}=require('./coop-nonmember-business.js');
const b=r('我們普通合作社不是政府委託，只是自己想發展，來買的外人占今年營業額百分之三十一，這樣有超過非社員業務上限嗎？');
assert.match(b.summary,/31%.*超過 30%/);
const e=r('改一個條件：同樣章程已有這業務、同樣為自己發展，不是委託，那比例降到剛好當年營業額30%，這樣還超標嗎，備查還要嗎？',b.coopNonmemberBusinessContext);
assert.match(e.summary,/30%.*未超過/);assert.match(e.steps.flat().join(''),/備查.*會計應獨立.*不能分紅/);
const g=r('普通合作社受政府委託代辦，非社員的業務在當年營業額占50%，要許可嗎？');assert.match(g.summary,/未超過 50%/);assert.match(g.steps.flat().join(''),/主管機關許可/);
const u=r('普通合作社業務想提供非社員使用，比例占今年營業額31%，不知道算哪種。');assert.equal(u.choices.length,2);
for(const c of u.choices){const a=r(c.question,u.coopNonmemberBusinessContext);assert.match(a.summary,/31%/);assert.equal(r(c.question),null);}
for(const q of ['信用合作社非社員授信占營業額31%，要限制嗎？','合作社解散後非社員使用收益要給誰？','一般合作社年底有結餘能按社員交易比例分嗎？','換題：協會決算怎麼報？'])assert.equal(r(q,b.coopNonmemberBusinessContext),null,q);
