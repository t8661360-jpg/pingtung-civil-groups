'use strict';
const test=require('node:test'), assert=require('node:assert/strict');
const {route}=require('./property-security-triage');
const normal='我們是商業同業公會，賣自己公會會館，不是縣商業會；全體60名代表，40人出席，26人同意，賣會館決議過了沒？';
test('oral sale confirms two denominators and no advance sale',()=>{
 const a=route(normal); assert.match(a.summary,/實到40人，至少要27票同意.*現在26票，本案未通過/);
 assert.match(a.steps.flat().join(' '),/不能先出售再追認/);
 assert.ok(a.refs.some(x=>x.source.includes('D0050100&flno=29')));
});
test('negated attendance is not counted and explicit vote correction replaces it',()=>{
 const a=route('不是說出席二十六。商業同業公會全體60、有40出席，只有26票同意賣自己會館。決議有到門檻嗎？');
 assert.match(a.summary,/實到40人.*現在26票，本案未通過/);
 const b=route('更正只把同意票改成27票。還是原本這個商業同業公會的會館出售、全體60人40人出席，這次過了嗎？',a.propertySecurityContext);
 assert.match(b.summary,/實到40人.*現在27票，出席和票數均達/);
});
test('do not flatten multi-party or mortgage into guild sale',()=>{
 for(const q of ['商業同業公會和縣商業會，前者60人40出席26同意賣會館，後者是抵押，不一樣嗎？','商業同業公會不是賣自己會館，是抵押，全體60人40人出席26票同意。','商業同業公會全體60人，40人出席26人同意，單純借其他人的會議室。']){
 assert.notEqual(route(q)?.propertySecurityContext?.exactPropertyVote,true);
 }
});
test('Chinese numerals and matched shorthand are numeric only with stated or confirmed denominators',()=>{
 const a=route('我們這個商業同業公會有六十位代表，到場四十位，贊成賣會館的只有二十六個。這樣票夠嗎？');
 assert.match(a.summary,/實到40人.*現在26票，本案未通過/);
 const shorthand='商業同業公會 60 / 40 / 26，賣公會會館有沒有過？可以先賣再交大會追認嗎？';
 assert.match(route(shorthand,a.propertySecurityContext)?.summary??'',/現在26票，本案未通過/);
 assert.notEqual(route(shorthand)?.propertySecurityContext?.exactPropertyVote,true);
});
