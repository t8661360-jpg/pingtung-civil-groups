const {test}=require('node:test'),a=require('node:assert/strict'),m=require('./cooperative-expulsion-sequence');
const q=(n,tail)=>'普通合作社社務會全體理監事15人，實際出席'+n+'人，'+tail+'，8票同意除名社員，成會嗎？通過了嗎？';
test('扣掉包含的列席者後才計算成會和票數',()=>{
 const x=q(10,'其中1位是列席的會務人員，不是理監事');
 a.equal(m.counts(x).attendance,9);
 a.match(m.numericPriority(x).summary,/只有9位.*未達成會/);
 const y=q(12,'包含兩位會務人員列席');
 a.equal(m.counts(y).attendance,10);
 a.match(m.numericPriority(y).summary,/10位實際出席理監事計，至少要8票/);
});
test('另外一位不誤扣，含意不明不猜',()=>{
 const original=q(10,'另外1位會務人員列席');
 a.equal(m.counts(original).attendance,10);
 a.match(m.numericPriority(original).summary,/至少要8票/);
 const x=q(10,'有會務人員列席，不知道有沒有算進去');
 a.match(m.numericPriority(x).summary,/請只補.*有表決權/);
 const p=m.numericPriority(original);
 a.match(m.correctedCount({original,data:p.coopExpulsionNumbers},'更正，實際出席10人，其中1位是列席的會務人員，不是理監事。').summary,/只有9位.*未達成會/);
 a.equal(m.numericPriority(q(10,'其中1位會務人員列席').replace('普通合作社','信用合作社')),null);
});
