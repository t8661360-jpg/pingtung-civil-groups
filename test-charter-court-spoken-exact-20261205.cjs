'use strict';
const assert=require('node:assert/strict');
const {explicitCharterMultiTally:f}=require('./association-charter-counted-consent.js');
const cases=[
'一般協會已經法院辦社團法人登記，會員80，合法出席41，會員大會想修章。30票夠嗎、最低幾票、若改全體書面要幾份？',
'我們社團法院那個法人登記早就辦好了，八十個會員來四十一個，現場改章程三十票贊成，這樣算有過嗎？',
'修章只有30票，現場有效41，應到80。縣府立案早就做了，也真的已經在法院辦完社團法人登記，不是只有縣府有立案喔，票數夠嗎？'
];
let prior;
for(const q of cases){
 const a=f(q);assert.ok(a,q);const t=a.charterVoteContext;
 for(const [k,v] of Object.entries({status:'member',total:80,attended:41,yes:30}))assert.equal(t[k],v,q);
 assert.match(a.summary,/至少 31/); assert.match(a.summary,/沒有達標/);
 assert.match(a.steps.flat().join(' '),/54 份/); prior=t;
}
const r=f('更正，不是法院登記法人，我們只有縣府立案，數字都一樣，改章程三十票這樣有過嗎？',prior);
assert.equal(r.charterVoteContext.status,'filed');assert.match(r.summary,/至少 28/);assert.match(r.summary,/達門檻/);
assert.equal(f('不確定是否有法院法人登記，會員80，合法出席41，會員大會修章30票夠嗎？'),null);
assert.equal(f('不是只有縣府立案喔，會員80，合法出席41，會員大會修章30票夠嗎？'),null);
assert.equal(f('另問普通合作社，之前數字不變，社員大會多久前書面通知？',prior),null);
assert.equal(f('更正，不是法院登記法人，我們只有縣府立案，另開一場改章程三十票有過嗎？',prior),null);
console.log('4 charter fixes and 4 safety controls PASS');
