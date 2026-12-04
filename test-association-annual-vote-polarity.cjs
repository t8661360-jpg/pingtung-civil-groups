const {test}=require('node:test'),a=require('node:assert/strict');
const mod=require('./association-ordinary-annual-accounts.js'),f=mod.heldButUnapprovedAccounts;
test('not yet approved and not yet seated are not the same fact',()=>{
 const x=f('我們是一般協會，去年會計報告已編好，會員大會還沒通過。能不能先把決算當通過報主管機關？');
 a.match(x.summary,/還沒經.*不能把它當成已通過/);
 a.match(x.steps[0][1],/請問大會已經開過，還是還沒開/);
 a.doesNotMatch(x.steps[0][1],/這場大會已召開/);
});
test('annual-vote colloquial negation does not become approval',()=>{
 a.match(f('我們協會的去年收支都結完了，會員那場還沒點頭，可以先當成決算過了送縣府嗎？').summary,/不能把它當成已通過/);
 a.match(f('不是合作社，是一般協會。會員大會還沒開，去年決算可以先當大會通過報縣府嗎？理事會該在年度終了後多久編妥，會計年度採曆年的話報表涵蓋哪段？').steps.flat().join('\n'),/事後提大會追認後才報備[\s\S]*1月1日至12月31日[\s\S]*三個月內/);
});
test('a factual correction to already approved cannot be reversed by a negated past state',()=>{
 const x=f('還是一般協會，同一份去年決算，更正是會員大會確實已經依法通過，不是還沒通過。現在可以報主管機關了嗎？');
 a.match(x.summary,/已由.*依法通過.*可以.*備查/);
 a.doesNotMatch(x.summary,/補送|漏送/);
});
test('different entity and hypothetical decisions do not match narrow guard',()=>{
 a.equal(f('普通合作社社員大會還沒承認去年度決算，可以先報主管機關嗎？'),null);
 a.equal(f('一般協會如果會員大會還沒通過去年決算，可以先報主管機關嗎？'),null);
});
