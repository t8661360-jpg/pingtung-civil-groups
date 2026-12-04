const test=require('node:test');
const assert=require('node:assert/strict');
const f=require('./association-resignation-term.js').preciseChairStatus;
const initial='一般協會的理事長已准辭，剩6個月，要補選嗎？';
const ctx=f(initial).resignationTermContext;
test('五個半月是明確不足六個月，不沿用已更正的六個月',()=>{
 for(const q of ['不是六個月，我剛才講錯。只剩五個半月，理事長已准辭，我們是一般協會。可以代理嗎、多久內？','更正，只剩5.5個月，可以代理嗎？','更正，剩五個月半，可不可以互推？']){
  assert.equal(f(q,ctx).resignationTermContext.stage,'short');
  assert.match(f(q,ctx).summary,/不足六個月.*一個月內.*代理/);
 }
});
test('接近門檻而不確定時不沿用過時的精確數字',()=>{
 assert.equal(f('更正，剩大約半年，可以代理嗎？',ctx).resignationTermContext.stage,'unknown');
 assert.equal(f('更正，剩六個半月，能不補選嗎？',ctx).resignationTermContext.stage,'long');
});
test('確認出缺、正好六個月與報告大會；沒有准辭則不誤判',()=>{
 const q='我們是協會。不是只有遞辭呈，理事會已決議他可以辭、職位依法已經出缺，任期正好六個月，是否補選？';
 assert.match(f(q,ctx).summary,/剛好六個月/);
 assert.match(f('我們協會的理事長依法確定出缺，這一屆還有六個月整，找常務理事代一代就好嗎？').summary,/剛好六個月/);
 assert.match(f('一般協會理事長已准辭，剩六個月，要補選及報會員大會嗎？').steps.flat().join(''),/大會舉行時報告/);
 assert.notEqual(f('更正，尚未准辭，我們協會理事長只剩五個半月，現在要補選嗎？',ctx)?.resignationTermContext?.kind,'confirmedChairRemaining');
 assert.notEqual(f('換個問題，普通合作社社員大會可不可以代理？',ctx)?.resignationTermContext?.kind,'confirmedChairRemaining');
});
