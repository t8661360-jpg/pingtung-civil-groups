'use strict';
const {test}=require('node:test');
const a=require('node:assert/strict');
const m=require('./cooperative-expulsion-sequence');
const qs=['普通合作社社務會除名社員，12位理監事有8位出席，5票同意，能通過嗎？','我們合作社理監事加起來12個，來了8個，5個點頭要把社員退掉，算數嗎？','合作社社務會要把人除名，理監事頭尾加起來十二位，八個到、五位贊成，有過嗎？','不是協會，是合作社，社務會全體理監事共12人，實到8人，5票同意除名。'];
for(const q of qs)test(q,()=>{
 const r=m.numericPriority(q);
 a.deepEqual(r.coopExpulsionNumbers,{total:12,attendance:8,ayes:5});
 a.match(r.summary,/至少要6票；5票不足/);a.match(JSON.stringify(r.steps),/8位出席已達成會/);
});
test('只更新新票數，保留原成會資料',()=>{
 const r=m.correctedCount(qs[3],'更正，6票同意，其他不變。');
 a.deepEqual(r.coopExpulsionNumbers,{total:12,attendance:8,ayes:6});
 a.match(r.summary,/6票達同意票門檻.*正式書面通知/);
});
test('換成一般協會按人民團體法，不進合作社',()=>{
 const q='不是合作社，是一般協會，會員大會會員16人到9人，6票贊成除名，有過嗎？';
 a.equal(m.numericPriority(q),null);
 a.match(m.associationExpulsionCount(q).summary,/實到9人，已達成會門檻。除名至少6票；6票達/);
 a.equal(m.associationExpulsionCount('法院已登記的社團法人一般協會，會員大會會員16人到9人，6票贊成除名，有過嗎？'),null);
 a.equal(m.associationExpulsionCount(q+'另外可以在群組公布地址嗎？'),null);
});
