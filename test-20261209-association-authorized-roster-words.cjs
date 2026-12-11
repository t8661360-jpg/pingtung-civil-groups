const {test}=require('node:test'),a=require('node:assert/strict'),route=require('./association-charter-tally-order.js');
test('全體有權 is the roster, not personal attendance',()=>{
 const q='協會全體有權100人到60人，10份有效書面委託各給不同會員，46票修章，還不知道法院法人登記。';
 const r=route(q);
 a.match(r?.summary||'',/全體 100 人.*60 人親自出席.*共 70 人.*47 票.*53 票/);
 a.doesNotMatch(r.summary,/100 人親自出席/);
});
test('在籍 and 沒做法院法人登記 retain the relevant headcount and status',()=>{
 const q='普通協會沒做法院法人登記，在籍80人，大會實到52人，章程修正有34票贊成。到場夠不夠、修章過了嗎、閉會會議紀錄還要送嗎？';
 a.match(route(q)?.summary||'',/80 人.*52 人.*35 票.*34 票未達/);
});
test('do not treat arbitrary nominal attendee references as membership roster',()=>{
 const q='普通協會沒有法院法人登記，52人到場，34票修章，另有80人看新聞。';
 a.match(route(q)?.summary||'',/尚缺全體/);
});
