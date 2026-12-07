const {test}=require('node:test');
const a=require('node:assert/strict');
const route=require('./association-charter-tally-order.js');
test('全體六十人來四十五人而非六十人出席，保留跨輪更正與不足成會',()=>{
 const apply=(q,prior)=>route(q,prior);
 for(const q of [
  '一般協會只有縣府立案、全體60人來45人、修章贊成33票，且大會已開完。成會及修章各過嗎？',
  '一般協會只向縣府立案。全體六十人只來四十五人，修章贊成三十三票，有過無？',
  '只有縣府立案的協會修章，會員有60人，來了45位，33票贊成。夠嗎？'
 ]){
  const z=apply(q);a.equal(z?.associationCharterTallyContext?.attended,45,q);a.match(z.summary,/至少 30 票同意；33 票達/);
 }
 const first=apply('一般協會只有縣府立案、全體60人來45人、修章贊成33票，且大會已開完。成會及修章各過嗎？');
 const updated=apply('同一場更正，不是只有縣府立案，法院的社團法人登記早就完成，開的是全體會員大會，60、45、33都不變。這還過嗎？',first.associationCharterTallyContext);
 a.match(updated?.summary??'',/實到 45.*至少 34 票同意；33 票未達.*差 1 票/);
 const insufficient=apply('一般協會只有縣府立案，全體60人來30人，修章贊成30票，有過嗎？');
 a.match(insufficient?.summary??'',/實到 30.*未達成會門檻.*不能算修章通過/);
 a.equal(apply('普通合作社會員總數60人來45人，這次修章同意33票。'),null);
});
