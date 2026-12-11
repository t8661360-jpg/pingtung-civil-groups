'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {oralCommercialArrears:ask}=require('./chair-candid-questions');
test('nine months of dues, not nine months since warning, and no automatic membership cancellation',()=>{
 for(const q of [
  '商業同業公會的公司會員欠繳會費已滿九個月，經過催告及警告仍沒繳，公會可否停權？',
  '我們這是商業同業公會，會員店家積了九個月的會費，也催過、警告過了還不繳，可以先停他會員權利嗎？',
  '商業同業公會的公司會員會費欠滿九個月，催告跟警告都有、仍沒付。停權之後是直接除名嗎？他派來的現任理事還能留任嗎？']){
  const a=ask(q);assert.match(a.summary,/已欠滿 9 個月.*警告且仍未繳.*不是直接註銷/);
  assert.match(a.steps[1][1],/停權且在生效期間.*現任理事、監事應依法解職/);
 }
});
test('one necessary change, several rights, and protected scopes',()=>{
 const a=ask('更正公司只欠八個月，商業同業公會早警告過，從來沒停業。現在能停權嗎、要從欠費還是警告算、可除名嗎、代表可出席嗎、可表決嗎、現任理事會因此解職嗎、這家兩位代表可先扣掉嗎？');
 assert.match(a.summary,/8 個月.*不能只因這筆欠費停權/);
 assert.match(a.steps[1][1],/仍可出席與投票.*不因這筆欠費.*扣除/);
 assert.equal(ask('不是商業同業公會，是一般協會會員欠會費九個月，能停權嗎？'),null);
 assert.equal(ask('商業同業公會公司會員欠會費滿九個月且已正式停權，可以投票嗎？'),null);
});
test('lack of warning remains material',()=>{
 const a=ask('商業同業公會的公司會員欠會費滿十個月，沒有警告，能停權嗎？');
 assert.match(a.summary,/未經有效警告.*不能.*停權/);
});
