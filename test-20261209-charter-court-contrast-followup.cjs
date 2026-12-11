const test=require('node:test'), assert=require('node:assert/strict'), route=require('./association-charter-tally-order');
test('rejects a county-only premise and counts the court-registered vote',()=>{
 const a=route('不是只有縣府立案，是有法院登記，章程修正現場32人同意，實到44，全數60。夠不夠？');
 assert.match(a?.summary??'',/全體 60 人.*至少 33 票.*32 票未達/);
 const b=route('協會只在縣府立案，法院那邊只收件還在審，現場32人同意，實到44，修章夠不夠？全數60。');
 assert.match(b?.summary??'',/僅主管機關立案.*至少 30 票.*32 票達/);
});
test('negative written-consent clause does not block the meeting tally and vote-only correction',()=>{
 const a=route('法院登記社團法人要修章，總數60、44人有效出席、32贊成，沒有改採全體書面同意，其他有效程序都具備。12月9日大會實際閉會。修章有過嗎？可先報新章程嗎？大會紀錄何時送縣府？');
 assert.match(a?.summary??'',/至少 33 票.*32 票未達/);
 assert.match(JSON.stringify(a?.steps),/30日內/);
 const b=route('更正只把現場32票改33票，其他條件不變。修章票數夠嗎，會議紀錄的期限是否改變？',a.associationCharterTallyContext);
 assert.match(b?.summary??'',/至少 33 票.*33 票達/);
 assert.match(JSON.stringify(b?.steps),/30日內/);
 assert.equal(route('法院登記的社團法人修章，改走全體書面同意，全體60名會員，40人書面同意；出席44人，32人贊成。'),null);
 const unknown=route('協會修章，全體60位、到場44、32同意，還不知道有沒有法院登記，可以先把兩種門檻說出來嗎？');
 assert.match(unknown?.summary??'',/僅立案至少 30 票.*至少 33 票/);
});
test('spoken roster and votes remain known while ambiguous filing is not promoted to completion',()=>{
 const a=route('我們協會有到法院辦法人，六十位裡來四十四個，三十二個點頭想改章程，這樣有夠嗎？');
 assert.match(a?.summary??'',/全體 60 人.*實到 44 人.*僅立案至少 30 票.*至少 33 票.*32 票/);
 assert.equal(a.associationCharterTallyContext.state,'unknown');
});
