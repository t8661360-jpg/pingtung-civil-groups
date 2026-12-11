const {test}=require('node:test');
const assert=require('node:assert/strict');
const mod=require('./property-security-triage.js');
const f=typeof mod==='function'?mod:mod.route;
test('association sale of buildings in everyday wording still counts votes',()=>{
 for(const q of ['普通協會會員60人實到45人，會員大會要出售協會房地，29票同意，有通過嗎？','我們一般協會六十個人，來四十五個，想賣我們的會館，二十九人點頭，夠不夠啊？','不是賣協會義賣品，是一般協會出售會館。60人有45人到、只有29票贊成，案子過嗎？']){
  const a=f(q);assert.ok(a,q);assert.match(a.summary,/至少要30票/);assert.match(a.summary,/29票.{0,8}未通過/);
 }
});
test('controls: no appropriation of merchandise, another organization or motion with no vote',()=>{
 assert.equal(f('一般協會義賣場要賣玩具，要開收據嗎？'),null);
 assert.equal(f('普通合作社的會員大會出席45人，29票，要賣自己的會館，這案過嗎？'),null);
 const n=f('一般協會會員60人到45個，出售協會會館，未給贊成票。');assert.ok(n);
 assert.doesNotMatch(n.summary,/本案已通過|達票數門檻/);
});
