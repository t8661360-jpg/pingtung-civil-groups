const test=require('node:test'),assert=require('node:assert/strict'),{explicitActivityPause:f}=require('./plain-spoken-winding-up');
test('ongoing association and canceled one-time event do not trigger dissolution',()=>{
 for(const q of ['我們普通協會只取消本月的一場活動，協會本身仍在運作；要因為活動取消就辦協會解散嗎？','平常協會都還在，這禮拜的活動不辦了，難道要去跟縣府辦整個會關掉嗎？'])assert.match(f(q).summary,/不用.*不是團體解散/);
});
test('correction to actually received grant with no recognized expenditure',()=>{
 const a=f('更正，縣府那筆其實已經匯到協會帳戶一萬元，活動照樣取消，沒有可核認支出。應該繳回嗎，是否仍不用解散協會？');
 assert.match(a.summary,/不必.*解散.*原補助機關/);assert.match(JSON.stringify(a.steps),/全額繳回/);
});
test('do not intercept actual dissolution, unpaid or mixed grants, or other organization types',()=>{
 for(const q of ['協會活動取消了，已決議解散，還要繳回立案證書嗎？','不是要解散一般協會，是只停辦活動。這場縣府補助核准還沒入帳，能不能只通知原補助機關，不用繳回沒收到的款？','普通合作社仍在，只取消活動，要因此解散嗎？'])assert.equal(f(q),null);
});
