const {test}=require('node:test'),a=require('node:assert/strict'),{route:r}=require('./commercial-chamber-actor-seats.js');
test('縣商業會與同業公會分開計親到半數',()=>{
 for(const q of ['屏東縣商業會會員代表大會，全體70位、親自出席34位，有18份代理。代理上限是17嗎？','我們問縣商業會的代表大會，不是普通協會，七十位裡真的來了三十四個，另外收十八張代開會的委託，能全部計入嗎？','十八不是本人到場的人，是代理書；親到34、全體70。這是縣商業會會員代表大會，代理最多能採幾個？'])a.match(r(q)?.summary??'',/34.*最多 17.*18.*不能全數/,q);
 const d=r('縣商業會代表大會本人到34、代理18；縣內商業同業公會代表大會本人到30、代理16。這兩場各算上限幾份，能否全數採計？');
 a.match(d.summary,/34.*17.*18.*30.*15.*16/);
 const f=r('更正，只改縣商業會親到34，代理是17而不是18；同業公會不變。兩份上限各如何？',d.commercialChamberActorContext);
 a.match(f.summary,/17 份，沒有超過.*30.*15.*16.*不能全數/);
 a.match(r('縣商業會代表大會有18份代理，最多採幾份？').summary,/還缺這一場的親自出席/);
 a.notEqual(r('縣商業會理事會親到34，代理18，最多幾位？')?.questionState?.focus,'chamber-proxy-caps');
});
