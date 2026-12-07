const {test}=require('node:test'),a=require('node:assert/strict'),{countyCommerceDues:f}=require('./local-commercial-guild-enrolment');
test('完整讀出百分之，與成數同義且不套公司入會或比率問法',()=>{
 const q=rate=>'屏東的商業同業公會自己是屏東縣商業會的團體會員，縣商業會可以抽它自己常年會費的'+rate+'當常年會費嗎？';
 for(const rate of ['百分之二十五','百分之25','25%','兩成半'])a.match(f(q(rate))?.summary??'',/不能收 25%.*20%/);
 a.match(f(q('百分之二十'))?.summary??'',/20% 在 10% 到 20% 之內/);
 a.match(f(q('百分之九'))?.summary??'',/不足法定 10%/);
 a.match(f(q('百分之二十五').replace('百分之二十五','不是百分之二十五，而是百分之二十'))?.summary??'',/20% 在 10% 到 20% 之內/);
 for(const q0 of [q('百分之十到百分之二十'),q('百分之二十點五'),'公會本身要不要加入縣商業會，常年會費可訂百分之二十五嗎？','不是縣商業會，是同業公會按營業額收資本額的百分之二十五。']){
  a.notEqual(f(q0)?.localGuildContext?.scope,'county-article59-explicit-ratio');
 }
});
