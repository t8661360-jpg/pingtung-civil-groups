'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const f=require('./ordinary-decision-remedies');
// Keep build fixtures self-contained for GitHub checkout.
const pair='法院登記的社團法人和一般合作社都開了大會，程序違反章程。甲是社團法人社員，有到會也當場異議，決議後20天；乙是合作社社員，缺席，決議後20天。誰可以向哪邊請撤銷、各期限多少？';
test('用組織和當場異議分開判斷，不互換主管機關與法院',()=>{
 const a=f(pair);
 assert.match(a?.summary??'',/1個月內書面向主管機關/);
 assert.match(JSON.stringify(a.steps),/3個月內向法院/);
 const b=f('只更正合作社那位當天有出席但沒有當場表示異議，法院另一位不變。',a.ordinaryDecisionRemedyContext);
 assert.match(b?.summary??'',/不能循合作社法第49條之1/);
 assert.match(JSON.stringify(b.steps),/3個月內向法院/);
});
test('程序撤銷與社團法人內容無效不是同一機制；未知要問',()=>{
 const a=f('一般合作社社員大會決議方法違章，決議後20天，不清楚他有沒有到場及當場反對。另一題是法院登記社團法人決議內容違法。先分開答哪些已知。');
 assert.match(a?.summary??'',/只需再確認是否出席/);assert.equal(a.choices.length,3);
 assert.match(JSON.stringify(a.steps),/第56條第2項屬無效/);
 for(const [i,c] of a.choices.entries()) assert.match(f(c.question,a.ordinaryDecisionRemedyContext)?.summary??'',i===2?/不能循合作社法第49條之1/:/1個月內書面/);
});
test('分流比較不當成實際選舉，換題及專屬司法狀態不攔截',()=>{
 const a=f('一般合作社社員大會決議程序違反章程，我當天有出席但沒當場表示異議。決議後20天，可請主管機關撤銷嗎？與選舉結果當場異議一樣嗎？');
 assert.match(a?.summary??'',/不能循合作社法第49條之1/);assert.match(JSON.stringify(a.steps),/不同程序/);
 for(const q of ['換新題：一般協會閉會後，大會紀錄多久內報備？','一般合作社現場選舉結果有異議，出席者可以隔天寄信嗎？','普通合作社理事會決議違章，有法定撤銷嗎？','法院登記社團法人總會已出席且當場異議，程序違章要多久請法院撤銷？']) assert.equal(f(q,a.ordinaryDecisionRemedyContext),null);
});
