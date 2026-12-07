const assert=require('node:assert/strict'),{associationOneProxyTally:r}=require('./chair-candid-questions.js');
const a='一般協會普通會員不能親自出席會員大會，可以寫委託書請不是本會會員的成年女兒代為投票嗎？';
const b='我們普通協會要開會員大會，我自己沒辦法到，叫沒入會的朋友拿我簽的紙去幫我投票，可以嗎？';
const c='不是讓另一個會員代投，是我的家人，他根本沒有加入這個普通協會。會員大會可以拿我的書面委託書去舉手表決嗎？';
for(const q of [a,b,c]){const y=r(q);assert.match(y.summary,/^不可以.*不是這個協會的會員/);assert.match(JSON.stringify(y.steps),/最多代理一人/);}
const e='一般協會的會員大會，受託者改成同一協會具有資格的正式會員，他只受我這一份書面委託。可以代理我投票嗎？';
assert.match(r(e).summary,/^可以.*一份有效書面委託/);
for(const q of [a.replace('不是本會會員','不確定是不是本會會員'),a.replace('一般協會','商業同業公會'),a.replace('會員大會','理事會'),'一般協會我不是會員，會員大會能委託已加入的朋友投票嗎？'])assert.ok(!r(q)?.questionState?.focus?.includes('proxy-identity'),q);
assert.match(r('一般協會會員大會同一人有兩份委託書，可以都算嗎？').summary,/不能把兩份都算/);
console.log('Association proxy identity: three equivalent oral denials, positive and narrow control cases passed.');
