const test=require('node:test'),assert=require('node:assert/strict');
const {reportingPeriodFirst:f}=require('./association-finance-meeting-month');
const now=new Date('2026-12-04T01:30Z');
const render=r=>[r?.summary,...(r?.steps??[])].flat(3).join(' ');
test('an explicit report range and coincident closed month fix both endpoints despite election meeting reference',()=>{
 for(const q of [
 '我們是一般協會，五月改選，同時報去年決算跟今年一到三月底的收支，帳就結到三月。這兩份各要寫哪段時間，去年那份何時編好，開完多久送紀錄？',
 '我們是一般協會，帳確實結到三月，今年1到3月底的期中收支跟去年決算各要寫哪段時間，五月改選完多久要送紀錄？']){
  const r=render(f(q,now));assert.match(r,/按你已確認.{0,22}1月1日至3月31日/);assert.match(r,/3月31日前/);assert.match(r,/閉會後30日/);
 }
});
test('a correction about the interim form offers both exact endpoints conditionally',()=>{
 const q='更正，我只問今年一到三月底的那張收支表，不是去年整年，也不問改選。要填哪兩個日期，可不可以拿來代替去年決算？';
 const r=render(f(q,now,true));assert.match(r,/且帳確實結到3月31日，起日填1月1日，迄日填3月31日/);assert.match(r,/不能取代上年度/);
});
test('tentative, mismatched, other group and grant input do not treat the month as already closed',()=>{
 for(const q of [
 '我們一般協會五月改選，同時報去年決算跟今年一到三月底的收支，帳就結到二月。這兩份各要寫哪段時間？',
 '我們一般協會五月改選，今年一到三月底的收支，預計帳就結到三月。這份要寫哪段時間？',
 '更正是一般合作社，我只問今年一到三月底那張收支表，不是去年整年。要填哪兩個日期？',
 '更正，我只問補助核銷的今年一到三月底收支表。這份要填哪兩個日期？',
 '更正，我只問今年一到三月底的收支表，還沒結帳。這份要填哪兩個日期？']){
  assert.doesNotMatch(render(f(q,now,true)),/按你已確認.{0,22}1月1日至3月31日|起日填1月1日，迄日填3月31日/);
 }
});
test('a direct question that states the proposed date is still unclosed answers the interim form, not the annual deadline',()=>{
 const q='一般協會只知道今年三月底還沒結帳，期中表能填到3月31日嗎？';
 const r=render(f(q,now));assert.match(r,/先不要填到尚未結帳的日期.*最近實際結帳日/);
});
