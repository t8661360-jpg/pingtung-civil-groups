const test=require('node:test'),a=require('node:assert/strict'),route=require('./association-address-steps.js');
test('unknown after court status is not affirmative and each answer retains the address filing',()=>{
 const q='另問：一個一般協會正式搬家、縣府已備查，是否有法院法人登記目前不清楚，我是承辦業務用的，只想知道兩種分流。';
 const r=route(q);
 a.match(r.summary,/先找法院核發的法人登記證書/);
 a.equal(r.choices.length,2);
 a.match(route(r.choices[0].question,r.associationAddressContext).summary,/要另辦/);
 a.match(route(r.choices[1].question,r.associationAddressContext).summary,/不用到法院/);
});
test('alternative uncertainty order does not change classification',()=>{
 for (const q of [
 '一般協會正式遷址已向縣府備查，不確定有沒有法院法人登記，還要不要找法院？',
 '一般協會移了正式會址，縣府已備查，不知道法院法人登記有沒有辦過。能不能先分兩種？',
 '一般協會正式搬家，縣府已備查，法院法人登記目前查不到。這代表不用再改法院登記嗎？']){
  a.equal(route(q).choices.length,2);
 }
 a.match(route('更正，這個一般協會的法院法人登記確實辦好了，新會址已向縣府備查，沒有換理事長。要不要另辦法院地址？').summary,/要另辦/);
 a.match(route('一般協會正式搬家、縣府已備查，原本不確定有沒有法院法人登記，後來確認在法院完成社團法人登記。地址還要改嗎？').summary,/要另辦/);
 a.match(route('一般協會正式搬家，縣府已備查，確定從沒向法院辦法人登記。也得另外去法院嗎？').summary,/不用到法院/);
});
