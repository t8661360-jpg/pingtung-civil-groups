'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {explicitCharterMultiTally:f}=require('./association-charter-counted-consent.js');
const short='另問，已向法院登記的社團法人，會員大會有120人中出席90人，修章要幾票？';
const col='已向法院登記的社團法人，一般全體會員大會修章，有120個人來90個，60個贊成';
const rev='九十位有到、六十位說贊成，會員總共一百二十位，這場就是全體會員大會，不是代表大會。我們有法院登記成社團法人，修章有沒有過、不能把只有縣府立案的三分之二套進來吧、若採全體書面要幾份？';
const ask='另問：已向法院登記的社團法人，會員120人到90，沒說採全體還代表大會，修章同意要幾票？';
test('法院登記：倒裝、中文數字與明示出席均以90為表決分母',()=>{
 for(const q of [short,col,rev,ask]){
  const a=f(q);
  assert.ok(a,q);
  assert.match(a.summary,/120 人.*61 人.*90 人.*68 票/);
  assert.match(a.steps.flat().join(' '),/80 份/);
  if(q===col||q===rev)assert.match(a.summary,/60 票不足/);
  else assert.equal(a.choices.length,2);
 }
});
test('確認全體大會只解除條件，不遺失原數字',()=>{
 for(const q of [short,ask]){
 const a=f(q).choices[0];
 const b=f(a.question); assert.match(b.summary,/68 票/);assert.equal(b.choices,undefined);
 const rep=f(f(q).choices[1].question);assert.match(rep.summary,/不能直接.*代表席次/);assert.doesNotMatch(rep.summary,/68 票/);
 }
});
test('真更正才換身分、代表制與團體反例不攔截',()=>{
 const q='更正，只有縣府立案，並沒有法院法人登記。一般全體會員大會修章，有120個人來90個，60個贊成。';
 assert.match(f(q).summary,/至少 60 票同意；60 票達票數門檻/);
 assert.equal(f(col.replace('全體會員大會','會員代表大會')),null);
 assert.equal(f(col.replace('社團法人','商業公會')),null);
 assert.equal(f(col+'，還問會費要不要追收'),null);
 assert.equal(f(col.replace('已向','不確定有沒有向')),null);
});
