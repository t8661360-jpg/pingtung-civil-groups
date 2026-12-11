const { test }=require('node:test');
const assert=require('node:assert/strict');
const {ordinaryVoluntaryExit:f}=require('./cooperative-stock-exit.js');
test('ordinary cooperative oral phrasing preserves four months and the charter condition',()=>{
 for(const q of ['一般合作社的社員想自願退社，會計年度年底結束，還有四個月，今天可以書面申請嗎？','我們是普通合作社，不想繼續當社員了，離年底還四個月，今天交書面可以嗎？','不是社員被開除，是自己要退出普通合作社。距離年底還有四個月，我現在可以寫申請嗎？']){
 const a=f(q);assert.match(a.summary,/4 個月.*可以現在.*章程/);
 }
});
test('two months cannot qualify for current year; preserves scope on direct correction',()=>{
 const a=f('普通合作社還有四個月才年度結束，我今天提書面退社，股金能今天拿回嗎？如果社員過世也要等年底嗎？');
 assert.equal(a.steps.length,3);assert.match(a.steps[2][1],/不用預告或等到年底/);
 const b=f('更正，只剩兩個月',a.coopStockContext);assert.match(b.summary,/2 個月.*不足三個月/);assert.equal(b.steps.length,3);
});
test('no time, credit or death alone are not pulled into the scoped timing rule',()=>{
 for(const q of ['合作社不想當社員，怎麼辦？','信用合作社自己要退出，離年底還四個月','普通合作社社員過世，離年底還四個月，也要等年底嗎？','更正，只剩兩個月'])assert.equal(f(q),null);
});
