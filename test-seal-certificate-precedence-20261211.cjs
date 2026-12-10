const {test}=require('node:test'), a=require('node:assert/strict');
const r=require('./association-handover-refusal');
test('明引第10條仍是具體尺寸問題',()=>{
 const x=r.officialSealSize('屏東一般協會依現行人民團體法第10條新刻圓形圖記，直徑2.9公分，舊印信條例常說由縣府發；現在可直接用嗎、誰製作？');
 a.match(x.summary,/不符合/);a.equal(x.questionState.focus,'verified-official-association-seal-size');
});
test('證書遺失和遷址「分開辦什麼」',()=>{
 const x=r.certificateReissue('一般協會章程沒改，紙本立案證書遺失，同時從屏東市搬正式會址到潮州，兩項分開辦什麼？');
 a.match(x.summary,/遺失原因.*補發/);a.match(x.steps[0][1],/理事會決議/);
});
test('只查原文或私人章不攔',()=>{
 for(const q of ['人民團體法第10條原文','屏東協會理事長個人章2.9公分，法條怎麼寫？'])a.equal(r.officialSealSize(q),null);
});
