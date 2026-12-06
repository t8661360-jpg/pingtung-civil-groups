const {test}=require('node:test');
const assert=require('node:assert/strict');
const {route}=require('./association-limited-mark-adoption.js');
const q='一般協會實體會員大會選九席理事，有效出席46人，';
const direct=q+'實際16人同意用限制連記，可以嗎？';
test('only actual 16 out of 46 qualifies with cap 4',()=>{
 const ans=route(direct); assert.match(ans.summary,/實際16人同意/); assert.match(route(direct.replace('46人，實際','46人實際')).summary,/實際16人同意/); assert.match(ans.steps[0].join(''),/最多圈4位.*不得再提出/);
 assert.match(route(q+'只有15人同意用限制連記，可以嗎？').summary,/只有15人同意，未達/);
 assert.match(route(q+'16人只是提議，還沒交會議表決，可改限制連記嗎？').summary,/提議人數不算/);
});
test('oral and negated proposal retain right votes, not participants',()=>{
 for(const text of ['一般協會開現場會員大會挑九個理事，來了46個，有16個把手舉起來說同意一張不要圈滿的投法，能改成限制連記嗎？','一般協會會員大會實體選九席理事，不是只有16人提議而已，實際有16位投票同意採限制連記，那天有效出席46人，能用嗎？'])
  assert.match(route(text).summary,/實際16人同意/);
});
test('ask only for vote, choices preserve attendance and seats, accept correction',()=>{
 const missing=route(q+'可以用限制連記嗎？');
 assert.equal(missing.choices.length,2);
 assert.equal(route(q+'15人不同意採限制連記，其他人表決結果不知道，能改嗎？').choices.length,2);
 assert.equal(route(q+"可以用限制連記嗎？",route(q+"16人只是提議，還沒表決限制連記").limitedMarkAdoptionContext).choices.length,2);
 assert.match(route(missing.choices[0].question,missing.limitedMarkAdoptionContext).summary,/至少要有16人/);
 const held=route(missing.choices[1].question,missing.limitedMarkAdoptionContext);
 assert.match(held.summary,/請只補實際同意人數/);
 const actual=route('實際有16位同意',held.limitedMarkAdoptionContext);
 assert.match(actual.summary,/實際16人同意/);
 assert.match(route('更正：只有15人同意',actual.limitedMarkAdoptionContext).summary,/只有15人同意，未達/);
});
test('other organizations, ballot validity, new topic, overcount and one seat do not get hijacked',()=>{
 const ctx=route(direct).limitedMarkAdoptionContext;
 assert.equal(route(direct.replace('一般協會','普通合作社'),ctx),null);
 assert.equal(route(direct.replace('一般協會','不是一般協會')),null);
 assert.equal(route(direct.replace('九席','一席')),null);
 assert.equal(route(q+'限制連記的選票實際圈了五個人是否無效？',ctx),null);
 assert.equal(route(q+'實際99人同意用限制連記，可以嗎？'),null);
 assert.equal(route('換新題：年度決算何時送？',ctx),null);
});
