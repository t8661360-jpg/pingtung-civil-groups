const {test}=require('node:test'),assert=require('node:assert/strict');
const {countyCommerceDues:f}=require('./local-commercial-guild-enrolment.js');
test('fee-only oral county alias and explicit federation distinction',()=>{
 assert.match(f('屏東商業會收公會團體常年費，開口要二成半，這樣有沒有超過？').summary,/不能收 25%/);
 assert.match(f('不是全國的同業公會聯合會，是縣商業會向團體會員收它常年會費的二成，這在範圍嗎？').summary,/20% 在 10% 到 20%/);
 const fed='換個團體，是各級商業同業公會聯合會，不是縣商業會。它向所屬團體收原會費百分之五，可以嗎？';
 assert.match(f(fed).summary,/5%，落在法定 5% 至 20%/);
 assert.match(f(fed.replace('百分之五','4%')).summary,/低於法定 5%/);
 assert.match(f('縣商業會向團體會員收原常年會費百分之五，可以嗎？').summary,/不足法定 10%/);
 assert.equal(f(fed.replace('所屬團體','所屬公司')),null);
 assert.equal(f('商業同業公會一定要加入商業會會員嗎'),null);
});
