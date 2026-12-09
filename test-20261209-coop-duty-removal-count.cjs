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
