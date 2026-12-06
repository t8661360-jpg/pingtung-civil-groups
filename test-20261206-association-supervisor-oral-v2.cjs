const assert=require('node:assert/strict'),test=require('node:test'),r=require('./association-supervisor-resignation-vote');
test('不同句序及否定仍只算一般協會一名監事，先成會再准辭',()=>{
 const cases=['一般協會監事共4位，親自到2位，2位都同意。現在只有一位監事書面請辭，章程沒有特別規定，監事會開得成嗎？能決議准辭嗎？','監事書面請辭，四名在任實到二名，來的都舉手了，這樣就能准他走嗎？我們是一般協會。','不是理事也不是理事長，是一般協會一位監事書面請辭。到場兩位都說好，但在任合計四人，沒加訂門檻，這樣有過嗎？','一般協會監事有四個，一個書面辭職，當天只來兩人、都同意。這算正式出缺嗎？候補是不是現在就能補上，要不要向會員大會報告？'];
 for(const q of cases)assert.match(r(q).summary,/監事 4 人，至少 3 人出席；實到 2 人，不成會，不能決議准辭/);
});
test('缺總數時保留二席與同意票，補四位才判定不成會或改為三席達門檻',()=>{
 const q='新案，一般協會一名監事書面請辭，實到二人兩人同意，但我沒有說現在監事在任總數；可否認定決議有效？';
 const a=r(q);assert.match(a.summary,/應出席的監事總數/);assert.equal(a.associationSupervisorVoteContext.total,null);
 const b=r('目前共有四位監事。',a.associationSupervisorVoteContext);assert.match(b.summary,/4 人.*實到 2 人，不成會/);
 const c=r('更正：還是這個一般協會、同一份書面辭呈，全部在任仍四位，改為實到三位，其中兩位同意，章程沒特別規定。這次可不可以准辭，後續怎麼做？',b.associationSupervisorVoteContext);
 assert.match(c.summary,/實到 3 人.*2 位有效同意已達一般准辭門檻/);
 assert.equal(r('目前共有四位監事。'),null);
});
test('一名請辭不當分母、複數請辭和其他團體不搶題',()=>{
 const a=r('一般協會，一名監事書面請辭，實到兩位，兩位同意，監事會能准辭嗎？');assert.equal(a.associationSupervisorVoteContext.total,null);
 for(const q of ['一般協會全體監事書面請辭，實到三位，兩票同意，可以嗎？','一般協會兩名監事同時辭職，實到三位，兩票同意可否准辭？','一般協會理事長書面請辭，監事會實到兩位，這樣能准辭嗎？','普通合作社監事書面請辭，四名在任實到二名，這樣能准辭嗎？'])assert.equal(r(q),null);
});
