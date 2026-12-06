'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {corporateLeaseVote:f}=require('./association-resolution-conflict.js');
const a='法院登記的社團法人要表決新的租約，理事長是房東本人，也有損害協會利益的風險；他本人是社員，能投自己的票或另外代投別人的書面委託票嗎？';
const b='我們協會有去法院辦法人登記喔，要跟會長本人租他的店面，條件對協會可能吃虧。這案他能投自己的，再幫別的會員投一票嗎？';
const c='不是一般會費案，是法院登記協會表決理事長自己當房東的新租約；他自己有利益，社團可能受損。手上雖有別人的合法委託書，自己跟代投兩張可不可以算？';
test('法人董事是房東且有損害之虞，本人與代理均迴避',()=>{
 for(const q of [a,b,c]){
   const x=f(q);assert.match(x?.summary,/不能投自己的一票，也不能代理/);assert.match(x.refs[0].source,/flno=52/);
 }
});
test('兩議案分開，無利害更正不因職稱禁止表決',()=>{
 const x=f('法院登記社團法人總會有兩個提案：一案是理事長個人當房東且有損害協會之虞，另一是沒有個別利益的普通會費案。這兩案別混，他的本票以及接受一名其他社員合法書面委託的票，各能投嗎？');
 assert.match(x?.summary,/會費案不因此一併排除/);assert.match(x.summary,/至多代一位社員/);
 const y=f('更正只改租約案的利害關係：放棄理事長個人的租約，改表決向完全無關的第三人租用，他也沒有特殊利害或損害社團之虞。不能只因為他是理事長就禁止本人票和依法代一人吧？',x.resolutionConflictContext);
 assert.match(y?.summary,/不必只因是理事長而迴避/);assert.match(y.summary,/章程沒有另行限制/);
});
test('不猜損害風險、不把地方立案當法人、不攔新題與簽約',()=>{
 assert.equal(f('法院登記社團法人租會長本人店面，不確定有沒有損害，他能投票嗎？'),null);
 assert.equal(f(a.replace('法院登記的社團法人','只有縣府立案的協會')),null);
 assert.equal(f(a+'還想問他可以自己兩邊簽約嗎？'),null);
 assert.equal(f('換新題：普通合作社找誰代表簽租約？',f(a).resolutionConflictContext),null);
});
