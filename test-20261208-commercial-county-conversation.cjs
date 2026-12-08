const {test}=require('node:test'),assert=require('node:assert/strict');
const {localMembershipActors:f}=require('./commercial-chamber-join.js');
test('county actors and explicit correction are separate',()=>{
 const a=f('屏東的商業同業公會沒加縣商會，公會要加誰、誰發通知、過三個月如何處理？同一地區另有一家沒有對口公會的公司開業，入哪個團體？縣商會能直接發罰單嗎？');
 assert.match(a.summary,/直接加入所在地縣商業會/); assert.match(a.steps[0][1],/不能直接開行政罰單/);
 const b=f('只更正公司其實有對口公會，已營業兩週；公會未加縣商業會的情況不變。公司現在要加誰、期限怎麼算？兩邊還是一樣罰嗎？',a.localActorContext);
 assert.match(b.summary,/一個月從實際開業算/); assert.match(b.steps[0][1],/不套公司罰鍰/);
});
test('oral referent and noncommercial contrast',()=>{
 assert.match(f('不是問店家要不要入公會，是我們同行公會自己還沒進縣商會。這是它該加的嗎？').summary,/請問你們是依法成立/);
 assert.match(f('主詞換成一般社區發展協會，不是公司也不是商業同業公會，這個協會也有同樣加入縣商業會的義務嗎？').summary,/不用/);
 assert.equal(f('高雄同行公會想進外商商會'),null);
});
test('unknown matching guild stays unknown when said colloquially',()=>{
 const r=f('我們店在屏東，對口公會沒查清楚，這樣是跟縣商會還是跟同業公會？');
 assert.match(r.summary,/沒查清楚不等於沒有/);
 assert.match(r.summary,/可先提供實際營業業別/);
 assert.equal(f('我們店在屏東，對口公會的地址沒查清楚，想查他們的電話'),null);
});
