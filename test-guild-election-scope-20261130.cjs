'use strict';
const assert=require('node:assert/strict');const {route}=require('./guild-election-scope.js');
const cases=["商業同業公會開會員大會想用郵寄選票罷免現任理事長，章程寫可通訊選舉，能嗎？","那不是罷免，是想改章程，請人回寄同意票可不可以？","商業同業公會章程規定郵寄理監事選票，何時確定合格名冊，什麼時候寄？","更正，不是理監事改選，是罷免，可以通訊投票嗎？","工商同業公會會員代表在名冊上，備註沒有選舉權，能不能領票？","補充，他只有被選舉權被限制，沒有說不能投票，還有票嗎？","不是公司退會，只是同業公會的會員公司換會員代表，要辦退會嗎？","合作社準社員沒有選舉權，可否參與股金附近的投票？","協會下個月要開會順便看帳，這是什麼會議紀錄才要報縣府？","一般協會有17人出席會員大會，11人贊成除名，夠嗎？","換題，協會成立大會拖36天才送立案，還能補嗎？"];
const tags=[/罷免理監事，不能套/,/修章表決不適用/,/可以用通訊選舉/,/罷免理監事，不能套/,/出席、投票及參選/,/出席、投票及參選/,/公司只換派會員代表/];
let prior=null;for(let i=0;i<tags.length;i++){const a=route(cases[i],prior);assert.match(a?.title||'',tags[i],cases[i]);prior=a?.questionState;}
for(const q of cases.slice(7))assert.equal(route(q,prior),null,q);
const e=route('商業同業公會，章程還沒規定，改選理監事能電子郵件寄回選票嗎？');assert.match(e?.summary||'',/電子郵件回傳/);assert.match(e.summary,/依法修章/);
assert.match(route('工商同業公會會員代表名冊註記無選舉權，還能領票嗎？')?.summary||'',/不能因列在名冊就領票/);
assert.match(route('補充，他只有被選舉權被限制，沒有說不能投票，還有票嗎？')?.summary||'',/不等於沒有選舉權/);
assert.equal(route('醫師公會可以線上投票選理監事嗎？'),null);
assert.equal(route('普通合作社不能參選的準社員可以投票嗎？'),null);
console.log('PASS guild mail vote scope, election eligibility, substitute representatives and correction');
