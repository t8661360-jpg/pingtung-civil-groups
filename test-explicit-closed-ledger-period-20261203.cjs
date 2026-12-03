const test=require('node:test'),a=require('node:assert/strict');
const {reportingPeriodFirst:f}=require('./association-finance-meeting-month');
const now=new Date('2026-12-03T09:50:00Z');
test('both reporting periods rely on an expressed closing date and not on the moved meeting',()=>{
 for(const q of ['我們一般協會五月大會改六月，四月底帳已關。去年那本跟今年期中兩份收支起訖怎麼寫？','一般協會已結到四月三十日，今年期中是哪天到哪天？年度報表另外要填去年整年嗎？']){
  const r=f(q,now);a.match(r.summary,/去年1月1日至12月31日/);a.match(r.summary,/今年1月1日至4月30日/);
 }
});
test('interim only does not reask meeting type or assume that a scheduled date is closed',()=>{
 const t='先不要算年度決算。我們協會有今年一到四月的已結帳資料，會還沒開，我會前做期中收支要怎麼填日期？';
 const r=f(t,now);a.match(r.summary,/今年1月1日至4月30日/);a.doesNotMatch(r.summary,/去年1月|請選/);
 for(const q of ['一般協會只問今年期中，四月底帳還沒結，我原本想結到六月底，日期怎麼寫？','普通合作社不是一般協會，已結到四月底，今年期中起迄怎麼寫？','一般協會有補助核銷，四月底帳已關，期中起迄怎麼寫？'])a.notEqual(f(q,now)?.title,'先按實際結帳日填期中收支');
});
