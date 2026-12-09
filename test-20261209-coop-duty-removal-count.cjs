const test=require('node:test'),a=require('node:assert/strict'),r=require('./association-recall-address-agenda').associationSpokenTally;
const orig='普通合作社把監事職權解除，不是理事長。全體80名社員、60個有效出席、40票同意，決議能不能當通過，遞補怎麼辦，可把另一個監事一併換掉嗎，報誰？';
test('total eligible members, not present attendees, determine cooperative officer removal',()=>{
 const x=r(orig);a.match(x?.summary??'',/80 名.*41 票.*40 票不足/);
 const y=r('更正只改有效同意票是41張，其他人及程序都不變。對原本那位監事有什麼不同？',x.spokenRecallContext);
 a.match(y?.summary??'',/有效出席 60 人、同意 41 票，已達兩道/);
 a.match(JSON.stringify(y?.steps),/仍須|法定事由/);
 a.match(r('一般合作社社員大會解除理事職權，全體80位，40位有效出席、40票贊成。')?.summary??'',/未成會/);
});
test('unknown attendance, role changes, and separate member expulsion do not inherit votes',()=>{
 a.match(r('一般合作社社員大會解除監事職權，全體80個社員、41票同意，沒有說實際出席。')?.summary??'',/核對有效出席/);
 const x=r(orig);
 a.equal(r('換題，更正只是另一位監事41票，其他不變。',x.spokenRecallContext),null);
 a.equal(r('一般合作社社員大會要除名普通社員，全體80名，出席60，40票同意。'),null);
 a.equal(r('信用合作社社員大會解除監事職權，全體80名，出席60，40票同意。'),null);
});
test('oral wording, unknown total and corrected mixed independent votes',()=>{
 const b=r('我們合作社全部八十個社員啦，今天來六十個，監事做事違反章程，四十票同意解除監事的職權，這樣有過嗎？');
 const x=r('一般合作社全體80人，到60位；40票同意解除監事職權，因為監事違反章程。另有一個普通議案也是40票同意，兩件都算過嗎？');
 a.match(x?.summary??'',/40 票不足.*40 票已達普通議案/);
 const y=r('更正：前一個解職案41票同意，其他條件不變，普通議案也照舊。',x.spokenRecallContext);
 a.match(y?.summary??'',/41 票，已達兩道.*40 票已達普通議案/);
 a.match(r('我們合作社來60位、同意40位，要改的不是章程，是解除監事職權。這樣過了嗎？全體社員數我不確定。')?.summary??'',/全體應計社員/);
 a.equal(r('普通合作社全體80名社員，有60人出席，40位贊成一般運動器材預算。'),null);
 a.match(b?.summary??'',/40 票不足/);
});
test('facts follow article citation or precede the named organization in a vote question',()=>{
 const fs=require('node:fs'),vm=require('node:vm'),src=fs.readFileSync('counter-upgrade.js','utf8').match(/function selectCounterDisplayCandidate[^\n]*/)[0];
 const gate=vm.runInNewContext(src+';selectCounterDisplayCandidate',{exactArticleAnswer:()=>({summary:'article only'}),focusedQuestionAnswer:()=>null});
 for(const q of [
  '一般合作社全體社員80人，社員大會有60人出席，因監事違反章程要依合作社法第42條解除職權，40票同意解除，可以嗎？',
  '四十票贊成、到場六十位。我問的不是改選或普通提案，是一般合作社全體八十位社員要解除違反章程的監事職權，能通過嗎？'
 ]){const x=r(q);a.match(x?.summary??'',/40 票不足/);a.equal(gate(q,x),x);}
 a.equal(gate('合作社法第42條',null).summary,'article only');
});
