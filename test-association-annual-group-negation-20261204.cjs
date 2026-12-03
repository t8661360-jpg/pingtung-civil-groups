const {test}=require('node:test'),a=require('node:assert/strict'),r=require('./association-ordinary-annual-accounts');
test('不丟法人身分或把明確否定的合作社當成正面分類',()=>{
 const q='不是合作社，改問有法院登記的社團法人：本年度決算由誰編、誰先審、會員大會沒過可當成通過嗎、會議紀錄多久報？';
 const answer=r(q);
 a.match(answer.category,/一般社會團體/);a.match(answer.summary,/不能直接按已通過送備查/);a.match(answer.steps.flat().join(' '),/監事會審核.*閉會後30日/s);
 a.ok(r.correctedAssociationFinance('不是社員組織，是已經到法院登記的協會，決算先要誰審，會員大會通過後可報備嗎？'));
 a.equal(r.correctedAssociationFinance('更正，確實是普通合作社，不是社團法人；社員大會已承認年度決算，多久內備查？'),null);
 const coop=r.correctedCooperativeFinance('更正，確實是普通合作社，不是社團法人；社員大會已承認年度決算，多久內備查？');
 a.doesNotMatch(coop,/社團法人/);a.match(require('./cooperative-assembly-calendar')(coop).summary,/承認後.*一個月/);
 a.equal(r.correctedCooperativeFinance(q),null);
 a.equal(r.correctedAssociationFinance('不是一般協會，是普通合作社；年度決算及通知怎麼辦？'),null);
});
