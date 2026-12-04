const assert=require('node:assert/strict');
const {charterAmendmentVoteCheck:answer}=require('./association-charter-counted-consent.js');
const filed=answer('一般協會只在縣府立案，會員大會出席60人贊成修章40票，票數達標嗎？');
assert.equal(filed.charterVoteContext.status,'filed');
for(const q of ['更正，有法院社團法人登記，其他數字一樣，大會出席60人贊成修章40票，數字夠嗎？','我們是已完成法院登記的社團法人，全體會員大會實到60人贊成修章40票，算票數是過了嗎？','一般協會已在法院辦法人登記，會員大會出席六十人同意改章程四十票，這樣符合嗎？']){
 const res=answer(q,filed.charterVoteContext);
 assert.equal(res.charterVoteContext.attended,60,q);
 assert.equal(res.charterVoteContext.yes,40,q);
 assert.match(res.summary,/沒有達標.*至少 45 人同意.*40 人/,q);
}
const lawful=answer('已在法院登記的社團法人，會員大會出席60人贊成修章45票，票數達標嗎？');
assert.match(lawful.summary,/同意比例達門檻.*至少 45 人同意.*45 人/);
const separate=answer('法院登記社團法人，會員大會出席60人，40人同意修章，數字夠嗎？');
assert.match(separate.summary,/沒有達標.*至少 45 人同意.*40 人/);
assert.equal(answer('一般合作社社員大會出席60人，贊成修章40票，數字夠嗎？'),null);
console.log('Confirmed attendance cannot be treated as independently labelled votes');
