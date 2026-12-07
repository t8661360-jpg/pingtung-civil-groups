'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./property-security-triage');
test('商業同業公會出售會館按有效出席換算 27 與 26 票',()=>{
 for(const [yes,text] of [[27,'出席和票數均達法定門檻'],[26,'本案未通過']]){
  const r=route(`屏東縣商業同業公會要出售自有的會館。會員大會共有60名代表、40人有效出席、${yes}票同意，出席及同意門檻都到了嗎？`);
  a.match(r?.summary??'',new RegExp(`至少40人出席；實到40人，至少要27票同意。現在${yes}票，${text}`));
 }
});
test('否定抵押後明示出售，真正抵押仍分流',()=>{
 const x=route('不是把會館抵押，是屏東商業同業公會要賣自己會館，會員大會有60位代表、40位有效出席、27票同意，算有過嗎？');
 a.match(x?.summary??'',/至少40人出席.*27票，出席和票數均達/);
 const y=route('屏東商業同業公會把會館抵押，會員大會如何決定？');
 a.doesNotMatch(y?.title??'',/出售房地/);
});
test('已知人數卻缺票數，且會後紀錄獨立分送',()=>{
 const r=route('屏東商業同業公會會員大會出售會館，全體60位，40人有效出席，但還不知道同意票。可以算門檻嗎？以及會議紀錄多久分送會員及要報哪些機關？');
 a.match(r?.summary??'',/實到40人，已達出席門檻/);a.match(r.summary,/還需要確定有效贊成票數/);
 a.match(r.steps.flat().join(' '),/十五日內分送各會員並報團體主管機關及目的事業主管機關/);
});
