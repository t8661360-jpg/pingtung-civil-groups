const a=require('node:assert/strict'),{test}=require('node:test'),{commercialGuildFormation:r}=require('./chair-candid-questions');
test('商業同業公會成立：已知四家、未知已有同類、籌備時鐘和成立追認彼此區分',()=>{
 a.match(r('成立屏東縣商業同業公會，更正只剩四家合格，另一家還沒拿到登記證照，可以申請成立嗎？').summary,/未達五家/);
 const unknown=r('屏東縣商業同業公會要籌組，五家都有證照，但不知道這一類公會是不是已經有了，能直接再成立一個嗎？');
 a.match(unknown.summary,/只設一會.*屏東縣政府.*不能.*直接另立/);
 const ready=r('屏東的商業同業公會已許可，籌備會剛成立。多久要弄好，什麼時候開始算，籌備費哪個會追認？');
 a.match(ready.summary,/成立日起三個月.*核准.*延長一個月/);
 a.match(JSON.stringify(ready.steps),/籌備費由籌備會籌墊，並提成立大會追認/);
 const delayed=r('屏東的商業同業公會籌備會已成立，但發起公司現在只剩四家合格，籌備期限從何時算？');
 a.match(delayed.summary,/成立日起三個月/);
 a.equal(r('一般協會籌備會剛成立，多久內開成立大會？'),null);
 a.equal(r('合作社籌備會剛成立，多久內開成立大會？'),null);
});
