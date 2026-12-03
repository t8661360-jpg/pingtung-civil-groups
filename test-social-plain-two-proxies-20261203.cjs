const test=require('node:test'),a=require('node:assert/strict'),{socialPlainProxy:f}=require('./representative-proxy-cap.js');
test('three ordinary association variants: two powers do not count twice',()=>{
 for(const q of ['一般協會會員大會，有一位會員拿兩份委託書，兩份都可以列入出席嗎？','普通協會開會員大會，有人替兩個沒來的人出席，可以把他代表的兩個人都算進人頭嗎？','不是商業同業公會，是一般協會。大會有個人一次收兩張代理書，計算到場可以加二嗎？']){
  const r=f(q);a.match(r?.summary||'',/不能把兩份都算進出席/);a.equal(r.choices,undefined);
 }
});
test('ordinary board with an explicit correction never counts proxies',()=>a.match(f('更正，是我們協會的理事會，不是會員大會，有兩位理事請另一位代簽到及代投，這樣算出席嗎？').summary,/不算出席/));
test('no takeover of corporate, guild, or quorum-changing mixed requests',()=>{
 for(const q of ['商業同業公會的代表大會有一位會員拿兩份委託書，兩份都可以列入出席嗎？','我們普通協會不知道是理事會還是大會，有一人兩張委託要嗎？','一般協會把會員大會改期，有一位會員拿兩份委託書，兩份都可以列入出席嗎？'])a.equal(f(q),null);
});
