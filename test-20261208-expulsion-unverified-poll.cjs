const test=require('node:test'),a=require('node:assert/strict');
const f=require('./association-special-resolution-tally').clearExpulsionTally;
test('同意票未知時先給最低數字，不宣布已除名或先刪會籍',()=>{
 const qs=[
 '普通協會有50位會員，30人合法出席，議案是除名一位會員。只知道已表決但贊成票尚未核對，能說除名案過了嗎？',
 '一般協會總共五十個會員，到了三十個，想把其中一位劃掉會籍，幾個點頭還沒數完；是不是可以先把他刪掉？',
 '不是那個人自己退會，也不是票已經確認：一般協會全體50、30出席，除名票數未核實。請問已知的最低要多少票？'
 ];
 for(const q of qs)a.match(f(q)?.summary??'',/至少要 20 票同意；正式同意票尚未核實，不能說已通過或把會員先刪掉/);
 const r=f('更正：一般協會同一場除名案開完了，會員50、出席30，確認18票同意，能否除名及何時須送這場的會議紀錄？',f(qs[2]).associationSpecialTallyContext);
 a.match(r.summary,/18 票不足/);a.match(JSON.stringify(r.steps),/實際閉會後30日/);
 a.equal(f(qs[0].replace('普通協會','普通合作社')),null);
 a.equal(f(qs[0].replace('普通協會','已辦法人登記的一般協會')),null);
 a.equal(f(qs[0].replace('除名一位會員','更改章程')),null);
});
