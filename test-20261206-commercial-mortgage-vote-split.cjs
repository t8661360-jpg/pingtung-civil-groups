const {test}=require('node:test');const assert=require('node:assert/strict');
const mortgage=require('./property-security-triage').commercialPropertyMortgage;
const tally=require('./commercial-assembly-votes').route;
const s=require('./commercial-mortgage-vote-split').route;
const split=q=>s(q,tally,mortgage);
test('Office mortgage and its colloquial variants require prior approval',()=>{
 for(const q of ['屏東縣商業會打算對自有辦公室設定抵押，可以由理事長先簽再報會員代表大會追認嗎？','我們是屏東縣商業會，想把自己那間辦公室押給銀行，理事長先簽可以嗎，還是會員代表那邊得先點頭？','屏東縣商業會要把自己名下的辦公處所設定他項權利擔保，能先辦再提大會嗎？','我們是縣商業會，想用自己的辦公室拿去銀行作保，代表沒同意以前能先請理事長簽嗎？'])assert.match(mortgage(q).summary,/不能先抵押.*大會通過.*備查/);
 assert.equal(mortgage('屏東縣商業會自己的辦公室可當會址嗎？'),null);
 assert.equal(mortgage('我是縣商業會會員，想讓銀行幫我個人作保，大會能先同意嗎？'),null);
});
test('Keep the two organizations separate in either order and change when only the number changes',()=>{
 const p='縣商業會用自有辦公室抵押，能不能先簽、何時大會先同意、辦完報哪裡？';
 const v='商業同業公會56個有效代表、有32個到、普通案16票，票數達標嗎？';
 const a=split(v+'；'+p);
 assert.match(a.summary,/商業同業公會.*29 位.*17 票.*16 票未達/s);
 assert.match(a.summary,/縣（市）商業會.*不能先抵押再追認.*備查/s);
 const b=split(p+v.replace('16票','17票'));
 assert.match(b.summary,/^縣（市）商業會/);assert.match(b.summary,/17 票達標/);
});
test('A negated mortgage is not a second branch for a purchase; false positives remain fenced off',()=>{
 const p='不是縣商業會要設定抵押，是縣商業會特殊需要購置不動產；先經大會授權給理監事聯席，聯席合法通過，可以先購入再追認嗎？';
 assert.match(mortgage(p).summary,/特殊需要的購置.*提大會追認/s);
 assert.doesNotMatch(mortgage(p).summary,/不能先抵押/);
 const a='商業同業公會56個有效代表、32位出席、普通案16票夠不夠？';
 assert.equal(split(a+'；一般協會辦公室設抵押，要先通過嗎？'),null);
 assert.equal(split(a+'；縣商業會會員怎麼派代表？'),null);
 assert.equal(split(a+'；縣商業會房子設抵押？另想問代理出席'),null);
});
test('Only an explicit correction with matching counts reuses the immediately prior other transaction',()=>{
 const q='商業同業公會56個有效代表、有32個到、普通案16票，出席門檻、票數門檻、是否通過怎麼算？';
 const a=split(q+'縣商業會另用自有辦公室抵押，能不能先簽、何時大會同意、辦完是否要送主管機關？');
 const c='更正：只是公會的普通案同意票由16改成17，另外那一件商業會設定抵押不變。商業同業公會56個有效代表、32個到，兩件各怎樣？';
 assert.match(s(c,tally,mortgage,a.splitMortgageVoteContext).summary,/17 票達標.*不能先抵押再追認/s);
 assert.equal(s(c,tally,mortgage),null);
 assert.equal(s(c.replace('32個到','33個到'),tally,mortgage,a.splitMortgageVoteContext),null);
});
