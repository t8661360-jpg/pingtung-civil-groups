const assert=require('node:assert/strict');
const {route}=require('./association-dues-voting-status');
const str=a=>[a.summary,...a.steps.flat()].join(' ');
function check(q,...ws){const a=route(q);assert.ok(a,q);for(const w of ws)assert.ok(str(a).includes(w),q+' | '+w);return a;}
check('我們是協會不是合作社，會員欠幾期會費就能直接除名嗎？另有人臨時不來會員大會，能不能把他從應出席人數扣掉？','出席三分之二','不能只因不來就從應出席');
check('商業同業公會的會員連續五個月沒繳，現在理事會要取消投票權，如果其實是上個月就繳清呢？','會費 5 個月','滿 6 個月且勸告','滿 9 個月、經警告','如果此前已繳清');
check('更正，剛才說的不是公會，是一般社會團體。章程沒寫欠繳會費會停權，可以直接不寄大會通知嗎？','不能因欠會費就不寄大會通知','仍按規通知');
check('商業同業公會已依法停權，昨天補繳欠繳的會費，如何復權和投票？','撤銷停權、准予復權','不能預先保證一定能投');
const a=check('我是會員，欠會費還能投票嗎，已經補繳完怎麼算？','之前提到的欠費與投票問題會保留');
assert.equal(a.choices.length,2);
assert.match(str(route(a.choices[0].question)),/先核對這次的資格/);
assert.match(str(route(a.choices[1].question)),/准予復權/);
for(const q of ['合作社股金欠三個月，可以除名嗎？','工業同業公會欠會費可否投票？','協會收會費要用 LINE Pay 嗎？','協會調高會費要不要修章？','我們第七期欠繳補助款要退會費嗎，還想知道何時除名','信用合作社欠繳會費是否停權？']) assert.equal(route(q),null,q);
