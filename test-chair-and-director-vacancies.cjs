const test=require('node:test'),assert=require('node:assert/strict'),{associationDirectorSeats}=require('./board-vacancy-seats.js');
const base='我們一般協會章程九位理事，任期內確實出缺，候補補完後只剩五位理事，要補選幾席？另外理事長只辭理事長，理事身分還在，剩餘任期剛好六個月，可以用代理嗎、多久內選？';
const answer=(q,prev)=>associationDirectorSeats(q,prev?.boardSeatContext);
test('兩種出缺分開，恰滿六個月一個月內補選；更正五個月可代理但仍須補四席',()=>{
 const r=answer(base);
 assert.match(r.summary,/須補選 4 席/);
 assert.match(r.summary,/6 個月。.*不能用.*出缺日起一個月內補選理事長/);
 assert.match(r.steps[0][1],/不因辭理事長多算一個理事缺額/);
 assert.equal(r.refs.some(x=>x.source.includes('D0050093&flno=17')),true);
 const c=answer('更正，只改理事長所遺任期是五個月，不是六個月，其餘條件不變。那個代理和補選席數怎麼算？',r);
 assert.match(c.summary,/須補選 4 席.*5 個月。.*出缺日起一個月內.*互推一人代理/);
 const d=answer('更正，只改理事長剩餘任期為六個月，不是五個月，其他不變。代理和補選席數呢？',c);
 assert.match(d.summary,/須補選 4 席.*6 個月。.*不能用/);
});
test('換序與六席剛好達標；缺任期先給席次後問兩分支，不接受跨團體舊條件',()=>{
 const r=answer('一般協會理事長只辭理事長，仍是理事，這一屆還有五個月，可以找人代理嗎？另外章程9席理事，任期中真的出缺，候補都補完後還有6位理事，缺的還要補選嗎？');
 assert.match(r.summary,/6／9 席.*不因這一條強制補選.*出缺日起一個月內.*互推一人代理/);
 const noTerm=answer(base.replace('剩餘任期剛好六個月，',''));
 assert.match(noTerm.summary,/須補選 4 席/);
 assert.equal(noTerm.choices.length,2);
 assert.match(answer(noTerm.choices[0].question,noTerm).summary,/須補選 4 席.*可在理事長出缺日起一個月內/);
 assert.match(answer(noTerm.choices[1].question,noTerm).summary,/須補選 4 席.*不能用/);
 assert.equal(answer('換一題，普通合作社理事會主席請假，可以代理嗎？',noTerm),null);
 assert.equal(answer(noTerm.choices[0].question),null);
});
test('不把待准辭、請假或連理事也不做都算作只辭理事長；較長表達不當整月',()=>{
 for(const q of [base.replace('理事身分還在','還沒同意辭職，理事身分還在'),base.replace('只辭理事長，理事身分還在','也辭了理事，理事身分不在'),base.replace('只辭理事長','只是請假')]){
  assert.equal(answer(q)?.boardSeatContext?.mixedChairSeats,undefined);
 }
 assert.equal(answer(base.replace('剛好六個月','五個月又三十天'))?.choices.length,2);
});
