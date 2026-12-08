const test=require('node:test'),assert=require('node:assert/strict'),{route}=require('./board-vacancy-seats');
test('current seats at the charter threshold, spoken and reordered',()=>{
 for(const line of ['普通協會，章程所定理事9席，出缺且候補依序遞補後在任6席，是否仍須補選？','我們一般協會那排理事本來九個，備取都照序補過了，現在還剩六個真的在做，不是只到六個開會；需要補選嗎？','不是問當天到場的人。普通協會遞補完在任六人，章定理事九席，還用不用再補足？'])assert.match(route(line)?.summary??'',/9 席.*6 席.*已達.*不強制補選/);
});
test('a corrected confirmed in-office count triggers filling every vacancy, not new term',()=>{
 const r=route('普通協會章定9名理事，候補補完剩在任6位。這樣要補選嗎、能否直接選下一屆、單一理事的書面辭職由誰准？');
 assert.match(JSON.stringify(r.steps),/理事會決議准辭/);
 const c=route('更正後在任只有五席；要不要依法補選？可以順便算成直接改選下一屆嗎？',r.boardSeatContext);
 assert.match(c?.summary??'',/5 席.*補選 4 席足額.*不是自動重選/);
});
test('do not infer member numbers from meeting attendance or apply old association numbers to a different body',()=>{
 const r=route('普通協會章定理事9席，候補遞補完成，還有6位在任，還要補選嗎？');
 for(const q of ['一般協會章定理事9席，遞補完成，但還有6位出席，補選嗎？','換題：普通合作社的理事那天只有五人到場，要補選嗎？','一般協會任期到了改選只選出6位，章定理事9席，不用補選吧？'])assert.notEqual(route(q,r.boardSeatContext)?.boardSeatContext?.ordinaryOralReplacement,true);
});
