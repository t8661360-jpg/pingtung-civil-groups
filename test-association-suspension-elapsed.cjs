const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./association-suspension-elapsed');
test('一般協會兩年職務剛好一年會員權停權，不逕解任',()=>{
 for(const q of ['普通社會團體協會的理事任期二年，依法受停權處分恰好十二個月，單憑這點一定要依人民團體法第23條立即解任嗎？','一般協會那位理事做兩年一任，現在被停權剛剛好一年欸，這樣光憑停權就要拔掉他嗎？'])assert.match(route(q).summary,/12個月剛好等於.*不解任/);
});
test('只作成停權決議與實際逾半，更正不混淆',()=>{
 const a=route('一般協會理事任期兩年，理事會今天才作成會員權利停權十三個月的處分。它今天就能把理事職拔掉、讓候補先上嗎？');
 assert.match(a.summary,/不能今天就解任/);
 const b=route('更正，會員權利停權已經實際連續執行一年又一天了，這位理事一任兩年，沒有提前復權，也沒有罷免或撤免，現在要不要遞補？',a.suspensionElapsedContext);
 assert.match(b.summary,/依法應解任，由候補理事依序遞補/);
});
test('分開理事與監事、缺實際期間不能直接判解任',()=>{
 const a=route('一般社團理監事本屆任期兩年。理事甲依法停權十三個月、監事乙只停權十二個月，兩人都沒有另被罷免或撤免，也還是會員。各自要不要立即解任？缺額是候補理事、候補監事哪一位遞補？');
 assert.match(a.steps[0][1],/但要看實際有沒有執行到逾半/);
 assert.match(a.steps[1][1],/剛好等於.*不解任/);
 const c=route('更正甲的停權從正好一年變成一年又一天，此次還是一般協會二年任期的理事，沒有其他事由。就這一點，理事職和候補應怎麼做？',a.suspensionElapsedContext);
 assert.match(c.summary,/確已執行逾半才解任/);
});
test('提前復權、改團體與一般停權權利非同一問法',()=>{
 assert.match(route('一般協會理事任期兩年，停權十三個月，但已提前復權，能直接解任嗎？').summary,/不可|不能拿原定/);
 assert.equal(route('商業同業公會的理事任期兩年，欠費停權可解職嗎？'),null);
 assert.equal(route('一般協會會員沒繳費被停權，能投票嗎？'),null);
});
