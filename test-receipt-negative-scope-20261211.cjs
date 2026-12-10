const test=require('node:test'), assert=require('node:assert/strict'), f=require('./finance-separation').receiptDeposit;
test('negative commercial label does not override explicit ordinary association',()=>{
 for(const q of ['換題：是一般社會團體協會，不是商業同業公會。收活動費能不能先扣掉場租只存差額？','不是公會，是一般協會。收會費可以扣完場租只存差額？','協會並非工商團體；收了活動費，場地費扣完只存淨額行嗎？']){
 const a=f(q);assert.match(a.summary,/^不可以.*只存差額/);assert.match(a.refs[0].title,/第5、16、17條/);}
});
test('actual commercial, mixed groups and general fee question remain separate',()=>{
 for(const q of ['普通協會和商業同業公會，收活動費扣掉場租只存差額可以嗎？','不是協會，是商業同業公會，收活動費先扣場租只存差額？','協會活動能收報名費付場租嗎？','一般協會收公開勸募善款可以先扣場租只存差額嗎？'])assert.equal(f(q),null);
});
