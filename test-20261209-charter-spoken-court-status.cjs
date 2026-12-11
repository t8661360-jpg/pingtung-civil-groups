const test=require('node:test'),assert=require('node:assert/strict'),route=require('./association-charter-tally-order');
test('法院登記的白話要用35票，不把在地立案、送件或否定當法人',()=>{
 for(const question of [
  '我們社團不是法人，是有去法院登記的那種法人協會；全體75、實到46、同意34，修章過嗎？',
  '協會有在法院登記，修章34票，全體75、出席46，算過嗎？',
  '法院那邊登記過的協會，全體75到46，34個點頭改章程，夠嗎？',
  '先說答案要不要過：同意34、實到46、會員全部75。我們不是只有縣府立案，是有做法院法人登記的協會，問修章。',
 ]) {const a=route(question);assert.match(a?.summary??'',/全體 75 人/);assert.match(a.summary,/34 票未達.*差 1 票/);}
 const b=route('更正，不是法院法人，只在縣政府立案；全體75到46，34同意修章，夠嗎？');assert.match(b?.summary??'',/34 票達/);
 const c=route('協會縣府已立案，法院那邊只收件還在審，全體75、實到46、同意34票，修章過嗎？');assert.match(c?.summary??'',/僅主管機關立案/);
 const d=route('協會不知道有沒有在法院登記，全體75、實到46、同意34票，修章過嗎？');assert.match(d?.summary??'',/僅立案至少 31 票.*至少 35 票/s);
 assert.equal(route('合作社有在法院登記，修章34票，全體75、出席46，算過嗎？'),null);
});
test('不把沒有做法院法人登記的有做片段當肯定',()=>{
 const a=route('協會只有縣府立案，沒有做法院法人登記，全體75、出席46、34票同意修章，能過嗎？');
 assert.match(a?.summary??'',/34 票達/);
});
