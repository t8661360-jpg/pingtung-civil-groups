const test=require('node:test'),assert=require('node:assert/strict'),route=require('./association-election-result-objection.js').route;
test('選票口語「到場投票、結果宣布後才發現記錯」會後第15日用書面',()=>{
 const a=route('我是一般協會有到場投票的會員，結果宣布後才發現記錯，今天是第十五天，可以口頭跟主席講還是一定要書面交給會方？');
 assert.equal(a?.context.day,15);assert.equal(a.context.attendance,'present');
 assert.match(a.summary,/第 15 天.*書面向辦理選舉的協會/);
 assert.match(a.steps.flat().join(' '),/不能代替正式書面異議/);
 const b=route('更正，其實我當天沒有出席，也沒有投票，現在是結果宣布後第十天；還能按選舉異議對團體交書面嗎，縣府能不能當第一站，誰要處理？',a.context);
 assert.equal(b?.context.attendance,'absent');assert.match(b.summary,/不能直接套用第25條/);
 assert.equal(route('一般協會理事長擔任主席是不是還能投票？'),null);
 assert.equal(route('普通合作社我有到場投票，結果宣布後第15天，口頭跟主席講或者書面交給會方？'),null);
});
test('「我本人當日沒有到場」不沿用曾出席身分',()=>{
 const a=route('普通協會的會員有到場參加選舉，結果宣布後第15天可以書面異議嗎，交給誰？');
 assert.equal(a?.context.attendance,'present');
 const b=route('更正，我本人當日沒有到場也沒有投票，是別人告訴我結果。這個十五天可否同樣用？',a.context);
 assert.equal(b?.context.attendance,'absent');assert.match(b.summary,/不能直接套用第25條/);
});
