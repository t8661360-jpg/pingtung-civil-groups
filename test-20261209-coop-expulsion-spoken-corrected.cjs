const {test}=require('node:test'),a=require('node:assert/strict'),m=require('./cooperative-expulsion-sequence.js');
const phrases=['我們是一般合作社開社務會，十二個理監事來九個，六個點頭說把那位社員除名，這樣有過嗎？','不是九票贊成，九人是出席；合作社社務會十二席，只有六票同意除名。能不能算通過？','普通合作社社務會12名理監事、9人有效出席、6票同意除名。除名過了嗎？若日後合法通過要書面通知誰，有沒有要再向社員大會報告？'];
test('colloquial, negated attendance, and notification mix preserve three separate counts',()=>{
 for(const q of phrases){a.deepEqual(m.counts(q.normalize('NFKC')),{attendance:9,ayes:6,total:12});const p=m.numericPriority(q);a.match(p?.summary||'',/至少要7票；6票不足/);a.match(p.steps[0][1],/書面通知被除名的社員.*報告/);}
});
test('only corrected votes keep the facts; unknown denominator and credit cooperative must not pass',()=>{
 const p=m.numericPriority(phrases[2]);const r=m.correctedCount({original:phrases[2],data:p.coopExpulsionNumbers},'更正只把除名贊成票數改為7，出席仍9人，其他不變，這樣票數達標了嗎？');
 a.match(r?.summary||'',/至少要7票；7票達同意票門檻/);a.deepEqual(r.coopExpulsionNumbers,{attendance:9,ayes:7,total:12});
 a.equal(m.numericPriority('信用合作社社務會十二席，九人出席、六票同意除名'),null);
 a.equal(m.correctedCount({original:phrases[2],data:p.coopExpulsionNumbers},'換題，一般協會除名7票'),null);
});
test('missing effective attendance asks only for the denominator',()=>{
 const x=m.numericPriority('普通合作社社務會有7票同意社員除名，只知道票數、不知道出席理監事人數，現在能判定過了嗎？');
 a.match(x?.summary||'',/還不能判定。已知7票同意；請只補.*合計幾人/);
});
