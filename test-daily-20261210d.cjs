'use strict';
const assert=require('assert');
const r=require('./round-fixes.js');
const ask=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
// 問「捐款能不能退」不能答成「可以接受捐款」
for(const q of ['一般自願捐款可以退還嗎','自願捐款可以要回來嗎','捐款可以退嗎','捐錢給協會之後可以退錢嗎','捐款人可以要求退錢嗎']){
  const a=ask(q)||{};
  assert.match(a.title||'',/捐款人要求退款/,q);
}
// 一般收捐款的問法不受影響
for(const q of ['協會可以收捐款嗎','接受捐款要開收據嗎']){
  assert.doesNotMatch((ask(q)||{}).title||'',/捐款人要求退款/,q);
}
console.log('ok test-daily-20261210d');
