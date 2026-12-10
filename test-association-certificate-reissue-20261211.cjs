const {test}=require('node:test'), a=require('node:assert/strict');
const r=require('./association-handover-refusal.js').certificateReissue;
test('毀損白話保留真正狀態',()=>a.match(r('我們屏東這個協會那張立案的紙爛掉了，地址都沒換，要找誰重辦？').summary,/毀損原因.*屏東縣政府.*換發/));
test('否定遷址不吞遺失補發',()=>{const x=r('不是要遷會址，是屏東縣一般協會的紙本立案證書弄丟了，重領要寫原因嗎？');a.match(x.summary,/遺失原因.*補發/);a.equal(x.steps.length,0);});
test('補證與遷址兩支',()=>{const x=r('屏東縣一般協會，紙本立案證書弄丟了，同時正式會址也從屏東市搬到潮州，請分開說補證與改會址分別要怎麼辦。');a.match(x.summary,/遺失原因/);a.match(x.steps[0][1],/理事會決議.*備查/);});
test('非遺損、交接及其他團體不搶答',()=>{for(const q of ['屏東縣一般協會，證書沒有弄丟，也沒壞，只是正式會址從屏東市搬到潮州，要送會員大會還是理事會決議再報？','協會紙本立案證書找不到，前任拒交，怎麼辦？','合作社立案證書毀損要補辦'])a.equal(r(q),null);});
