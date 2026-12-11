'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {memberMeetingRights:a}=require('./association-dues-vote');
test('legally effective suspension bars the members reps from voting or delegating',()=>{
 const x=a('商業同業公會一家公司欠費九個月，已依法正式停權且生效，還沒補繳。它的會員代表能到大會表決嗎？可請同公會別人用委託代投嗎？');
 assert.match(x.summary,/不能.*出席、投票.*不能靠委託/);
});
test('original 70 including that companys 3 means 67, not zero or unchanged',()=>{
 const x=a('不是剛被催，是已收到正式停權決定且仍有效。商業同業公會應到代表名冊原有70位且還含這家公司派的3位，大會分母現在多少、這三位能委託投票嗎、這家公司派的現任理事可繼續做嗎？');
 assert.match(x.steps[0][1],/分母為 67 位/);
 const y=a('更正同一案只有警告、沒有停權，還能投票嗎？',x.associationDuesVoteContext);
 assert.match(y.steps[0][1],/分母仍是 70 位/);
 assert.match(y.steps[1][1],/不因此解任/);
});
test('no double subtraction; unknown and unspecific cases stay outside',()=>{
 const x=a('商業同業公會會員欠會費已依法正式停權且已生效，會員大會名冊有70位，已扣除這家公司派的3位，能再扣嗎？');
 assert.match(x.steps[0][1],/已扣過則不再扣/);
 assert.equal(a('這個公會有欠費但我不知道有沒有正式停權，名冊可扣嗎？'),null);
 assert.equal(a('一般協會會員欠費已正式停權，代表可以委託嗎？'),null);
});
