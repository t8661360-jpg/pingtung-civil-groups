const {test}=require('node:test'),a=require('node:assert/strict');
const {plainCommercialSale:f}=require('./property-security-triage.js');
test('reads spoken, reordered and negative purchase sale-count statements',()=>{
 for(const q of [
  '咱屏東商業同業公會想把自己的會館賣掉，依法算是60人裡頭到45，挺賣的27票，有過嗎？',
  '27張贊成，45個有出席，全部該到的60個，商業同業公會問賣會所，不是問買新的。算過了嗎？',
  '商業同業公會欲出售會館，60人中有效到45、贊成27，能通過嗎？',
 ]) a.match(f(q)?.summary??'',/至少要40位出席。實到45位.*至少要30票同意。這一案有27票，票數不足/);
});
test('keeps the second organization as minutes only and recalculates verified revised facts',()=>{
 const r=f('商業同業公會要賣會館全體60名、45有效出席、27贊成；縣商業會是另一場，會後紀錄各幾天內送、要報兩個機關還是一個？');
 a.match(r?.summary??'',/27票，票數不足/);a.match(r.steps[1][1],/15日.*縣商業會另一場.*第41條/);a.equal(r.steps.length,2);
 a.match(f('更正，同一場是40人有效出席，不是45，整體60跟27張同意票都一樣，賣會館票數夠嗎？',r.propertySecurityContext)?.summary??'',/27票，票數達門檻/);
 a.match(f('更正，改成有效親到40，贊成票不變，其他總數60不變且無代理，出售案可以通過嗎？',r.propertySecurityContext)?.summary??'',/27票，票數達門檻/);
 a.match(f('更正，贊成票不知道、有效出席40、全體60不變，賣會館可以嗎？',r.propertySecurityContext)?.summary??'',/請補/);
 for(const q of ['另問如何買東西？','一般協會60人中有40人到會，27票想賣會館。','商業同業公會出售會館總共60人到40，代理13，贊成27。','商業同業公會並非賣會館，是借用一天，全部60實到40。'])a.equal(f(q,r.propertySecurityContext),null);
});
