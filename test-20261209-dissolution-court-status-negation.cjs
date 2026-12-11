const {test}=require('node:test'),a=require('node:assert/strict'),{route:r}=require('./dissolution-numeric-tally.js');
test('negated county-only registration does not erase explicit court registration',()=>{
 for(const q of [
 '另問，不是只去縣府立案，我們是法院已登記的公益性社團法人。全體90，出席60，40票同意解散；成會了嗎、票夠嗎、是不是照一般協會同樣算法？',
 '另問，不是只有縣府立案，我們是已完成法院登記的公益性社團法人，全體90、到60、59同意解散；能不能據此開始清算分配？',
 '另問，我們協會已在法院登記成法人，總共90個有表決權的人，只來60。59個贊成把協會收掉，票夠不夠？']){
 const o=r(q);a.equal(o?.dissolutionTallyContext.kind,'legal',q);a.match(o.summary,/不能用這組票數/);a.match(o.steps.flat().join(' '),/全體會員 90 人算，至少 60 票/);
 }
});
test('affirmed nonprofit scope and the denominator persist for a same-case correction',()=>{
 const p=r('已完成法院登記的公益性社團法人，全體90人、到60人、59票同意解散，夠嗎？').dissolutionTallyContext;
 const o=r('接著更正只改票數，同一社團法人是60票贊成，其他不變。是否達解散票數門檻，以及清償後可不可以把剩餘款分給自然人會員？',p);
 a.equal(o?.dissolutionTallyContext.yes,60);
 a.match(o.summary,/達到.*解散票數門檻/);a.match(o.steps.flat().join(' '),/不得歸屬自然人或營利團體/);
});
test('known filed status and unknown contradictory status do not become court status',()=>{
 const f=r('一般協會只有縣府立案，沒有做法院登記，全體90、到60、40票同意解散。票數是否達門檻？');
 a.equal(f?.dissolutionTallyContext.kind,'filed');a.match(f.summary,/達到.*解散票數門檻/);
 const ambig=r('一般協會只有縣府立案，法院已登記為公益性社團法人，90名會員、60出席、40票同意解散。');
 a.equal(ambig?.dissolutionTallyContext.kind,'assoc');a.equal(ambig?.choices?.length,2);
});
