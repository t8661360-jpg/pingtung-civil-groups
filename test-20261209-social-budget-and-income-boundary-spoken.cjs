'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),{socialClosingForms:r}=require('./annual-finance-filing.js');
const q=Object.fromEntries([["straight", "我們是一般協會，當年年度預算是新臺幣300萬元，年度決算總收入是300萬零1元。要另備總分類帳和明細分類帳嗎？決算可用附件二簡式嗎？"], ["oral", "我們一般協會原本編的預算剛好三百萬，年底結帳收入多一塊，這樣總帳跟明細要多做嗎？那報表還可以填簡單版嗎？"], ["reorder", "不是問支出，也不是兩個都是預算。一般協會決算全年總收入是3000001元，編的年度預算則是3000000元，需另備總分類帳和明細分類帳、決算可用附件二嗎？"], ["mix", "一般協會年初預算300萬元、年底決算總收入300萬零1元。總分類簿與明細分類簿要不要另備？決算可用附件二嗎？會員大會已正式閉會後多久把會議紀錄送主管機關？"], ["control", "我們是一般協會，當年年度預算是新臺幣300萬元，年度決算總收入也是300萬元。要另備總分類帳和明細分類帳嗎？決算可用附件二簡式嗎？"], ["missing", "一般協會去年收入到底多少我不知道，只知道上年度預算正好300萬元，總分類帳跟決算簡式各怎麼判斷？"]]);
for(const k of ['straight','oral','reorder','mix'])test(k+'：預算與決算不是同一欄',()=>{
 const x=r(q[k]);assert.match(x.summary,/3,000,001 元.*應用附件一/);
 assert.match(JSON.stringify(x.steps),/本案預算未超過門檻/);
 if(k==='mix')assert.match(JSON.stringify(x.steps),/大會紀錄另外算 30 日/);
});
test('同額可以簡式；未知收入不拿預算代替',()=>{
 assert.match(r(q.control).summary,/剛好 300 萬元也在內/);
 assert.match(r(q.missing).summary,/請先用已結帳/);
 assert.match(JSON.stringify(r(q.missing).steps),/本案預算未超過門檻/);
});
test('多一塊若是跟去年比，不推定比預算多',()=>{
 const x=r('一般協會預算剛好三百萬，年底結帳收入比去年多一塊，決算可以用簡單版嗎？');
 assert.doesNotMatch(x?.summary??'',/3,000,001/);
});
test('其他組織不套用',()=>assert.equal(r('普通合作社原本編的預算剛好三百萬，年底結帳收入多一塊，報表可以填簡單版嗎？'),null));
