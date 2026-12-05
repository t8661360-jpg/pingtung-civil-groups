const a=require('node:assert/strict'),{commercialDisputedMembership:r,commercialMemberClosure:c}=require('./chair-candid-questions');
const questions=[
 '另外問，我不確定是因欠費停權，還是公司停業被註銷，知道是商業同業公會。我需要說清楚哪個處分和日期，小屏才能判斷代表還能不能投票？',
 '商業同業公會的公司有欠費又有停業，不知道是欠費停權還是停業註銷會籍。派去的代表能投票嗎？'
];
for(const q of questions){
 const x=r(q);a.match(x.summary,/先分是欠費停權.*註銷/);a.equal(x.choices.length,3);a.match(r(x.choices[0].question).summary,/正式|依法作成.*有效/);a.match(r(x.choices[1].question).summary,/滿一年.*仍未復業|滿一年.*尚未復業/);a.match(r(x.choices[2].question).summary,/生效日期/);
 for (const v of x.choices) a.doesNotMatch(v.question,/我不確定|投票嗎/);
}
a.equal(r(questions[0].replace('商業同業公會','工業同業公會')),null);
a.equal(r('商業同業公會會員公司欠費七個月只有警告，沒有停權，仍可投票嗎？'),null);
a.match(c('商業同業公會會員公司停業還未確定多長，還沒復業，能直接註銷會籍嗎？').summary,/確已滿一年而且目前仍未復業/);
