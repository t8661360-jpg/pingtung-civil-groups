const assert=require('node:assert/strict');
const fixture=require('./scripts/catchup-verify-20261206.json');
const {route:finalRoute}=require('./catchup-final-legal'),{route:follow}=require('./catchup-followup-legal'),{route:plain}=require('./catchup-plain-legal'),mod=require('./verified-mixed-questions'),clause=require('./verified-clause-routing');
const deps={verifiedJointCalendarAssembly:require('./joint-calendar-separate-assemblies').route,verifiedInKindDonationAnswer:require('./in-kind-donation-distinction').answerDonation,verifiedAssociationRevocationWinddown:require('./association-revocation-winddown'),verifiedAssociationDissolutionSubsidizedAssets:require('./association-dissolution-subsidized-assets').route,verifiedAssociationAdmissionAnswer:require('./association-admission-equality').associationAdmissionEquality,verifiedAssociationDuesVote:require('./association-dues-vote').duesVote,verifiedIndependentClauses:require('./verified-clause-routing').verifiedClauses,verifiedMixedQuestionAnswer:require('./verified-mixed-questions').answerMixed,verifiedBudgetApproval:require('./budget-approval-stages').route};
const render=a=>[a?.title,a?.summary,...(a?.steps||[]).flat(),a?.choiceHeading,...(a?.choices||[]).map(x=>x.label),...(a?.refs||[]).map(x=>x.title)].join('\n');
assert.equal(fixture.tests.filter(x=>x.kind==='FAIL').length,78);
assert.equal(fixture.tests.filter(x=>x.kind==='REVIEW').length,15);
for(const t of fixture.tests){const a=finalRoute(t.q,deps)||follow(t.q,deps)||plain(t.q)||mod.priorityCompound(t.q)||clause.verifiedClauses(t.q);assert.ok(a,t.q);for(const x of t.want)assert.ok(render(a).includes(x),t.q+' missing '+x);}
for(const q of ["信用合作社理事長辭職、理事又出缺，代理理事長跟補選是不是同一件事？","協會理事長辭職、理事又出缺，代理理事長跟補選是不是同一件事？另外問會費","商業同業公會9月開會要準備哪一段財務報表？開會通知要提前幾天？","獅子會總會要解散，分會可以一起分錢嗎？","協會理事選舉發出83張但票匭開出86張，主席已宣布結果，我要跟誰提異議？另外問補助","社區發展協會想把投票名冊放上網，會員大會要用通訊投票可以嗎？另外問罷免"])assert.equal(finalRoute(q,deps),null,q);
console.log('94 fixed questions and 6 scope guards passed');
