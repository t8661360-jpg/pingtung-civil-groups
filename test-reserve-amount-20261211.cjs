const test=require('node:test');const assert=require('node:assert/strict');
const {route:f}=require('./organization-reserve-fund');
test('formal / colloquial reserve above cap on total revenue instead of surplus',()=>{
 for(const q of ['我們是一般社會團體協會，今年收入總額50萬、結餘30萬，準備基金可提12萬嗎？','一般協會今年總共收五十萬，扣開銷剩三十萬，想先挪十二萬當備用金，這筆是正式的準備基金，可以嗎？','不是普通零用金，是協會正式準備基金。要拿十二萬先備著，今年總收入五十萬、結餘三十萬，二成要乘哪一個？']){
 const r=f(q);assert.match(r.summary,/^不可以。.*500,000.*100,000.*120,000.*20,000/);assert.match(r.summary,/不是用年度結餘/);}
});
test('exact amount allowed; interest only after formal authorization',()=>{
 const r=f('一般協會今年收入50萬、想提10萬元準備基金，利息可以併入一般帳戶或讓理事長先花再補決議嗎？');
 assert.match(r.summary,/可以。.*100,000.*未超過/);assert.match(r.summary,/利息跟基金一起專戶存儲/);
});
test('one relevant correction retains annual receipts; unknown base not guessed',()=>{
 const first=f('一般協會收入總額50萬，準備基金可提12萬嗎？');
 assert.match(f('更正，準備基金改為10萬',first.reserveFundContext).summary,/可以。.*500,000/);
 const missing=f('一般協會準備基金想提12萬，結餘30萬，夠嗎？');
 assert.match(missing.summary,/請問該年度收入總額是多少/);
});
test('does not mix business rates, grants or different years',()=>{
 assert.equal(f('商業同業公會收入總額50萬、準備基金想提12萬').questionState.focus,'cross-reserve-fund');
 assert.equal(f('一般協會收入總額50萬、準備基金想提12萬，再併入補助結餘').questionState.focus,'cross-reserve-fund');
 assert.equal(f('一般協會去年收入總額50萬、今年準備基金要提12萬').questionState.focus,'cross-reserve-fund');
});
