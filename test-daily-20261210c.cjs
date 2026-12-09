'use strict';
const assert=require('assert');
const r=require('./round-fixes.js');
const ask=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
// 只問「無故缺席怎麼認定」＝請假算不算無故缺席
for(const q of ['無故缺席怎麼認定，請假算不算','什麼叫無故缺席','無故缺席怎麼認定']){
  assert.match((ask(q)||{}).title||'',/連續兩次無故缺席/,q);
}
// 問會員或員工的缺席不套理監事規定
for(const q of ['會員無故缺席怎麼認定','員工無故缺席怎麼算']){
  assert.doesNotMatch((ask(q)||{}).title||'',/理事、監事連續兩次無故缺席/,q);
}
// 會員人數少會不會被解散：解散路徑模組要讓出
const lp=require('fs').readFileSync(__dirname+'/association-liquidation-path.js','utf8');
assert.ok(lp.includes('交給規則層直答'));
for(const q of ['會員剩下幾個人協會會被解散','會員剩幾個人會被解散']){
  assert.match((ask(q)||{}).title||'',/沒有訂人數下限/,q);
}
console.log('ok test-daily-20261210c');
