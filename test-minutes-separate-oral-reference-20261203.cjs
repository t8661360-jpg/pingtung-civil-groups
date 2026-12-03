const test=require('node:test'),a=require('node:assert/strict'),{route}=require('./association-minutes-finance.js');
test('association filing with short oral assembly and detached minutes reference',()=>{
 for(const q of ['我們一般協會，大會開完了，那份會議紀錄最晚多久要報備？','我們協會的大會剛散會，紀錄什麼時候報主管機關？','一般協會大會已結束，會議記錄多久送縣府？']){
  const r=route(q);a.match(r?.summary||'',/閉會後30日/);a.ok(!r.choices?.length);
 }
});
test('distinguish retention, ambiguous minutes, and cross-type/corrected scope',()=>{
 a.doesNotMatch(route('一般協會大會開完了，紀錄要自己留幾年？')?.summary||'',/會員大會的紀錄要在閉會後/);
 a.equal(route('普通合作社的大會開完了，那份紀錄多久要報備？'),null);
 a.match(route('一般協會，不是會員大會，是理事會紀錄，也要報備嗎？').summary,/理事會紀錄原則自己留/);
});
