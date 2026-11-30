'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {route}=require('./finance-separation');
const a=route('我們協會人少，章程沒寫，理事會想讓會計跟出納由同一個人做，另一位負責看帳就好了嗎？');
assert.match(a.title,/編制不足/);
assert.match(a.summary,/沒.{0,2}明文一律准許/);
assert.match(a.summary,/監事會獨立查核/);
const b=route('補充，剛才說錯，是出納負責把款匯出去，記帳工作給志工，理事長一個人的印章能不能代替三方簽章？',a.financeSeparationContext);
assert.match(b.title,/單獨用印/);
assert.match(b.summary,/團體負責人、秘書長或總幹事、以及財務人員/);
for(const q of ['換題，不是志工，是一般社團的當選監事，能不能兼任會計？他不領薪、查帳時會退出，這樣可以報主管機關嗎？','協會現任理事可以兼任聘來的會計嗎？']){
 const x=route(q,b.financeSeparationContext);
 assert.match(x.title,/不能兼任聘僱會計/);
 assert.match(x.summary,/不能代替/);
}
const c=route('如果不是協會而是一般消費合作社，社員大會想把會計、出納、監事與財務主管放同人，還讓他審決算，應查哪套法、哪個角色要先分開？',a.financeSeparationContext);
assert.match(c.title,/合作社.+不同人/);
assert.match(c.steps.flat().join(''),/不得兼任本社事務員或技術員/);
assert.match(route('更正，提款只要會長蓋一個章可不可以？',a.financeSeparationContext).title,/單獨用印/);
assert.match(route('我們不是合作社，是社會團體，人少，會計和出納可以同一人負責嗎？',c.financeSeparationContext).category,/^社會團體/);
for(const q of ['信用合作社能讓會計與出納同一人嗎？','換題，成立新的協會如何去銀行開戶？','會計做年度決算報表需要幾張？','合作社的監事可以查帳嗎？','一般協會只是會計離職不是理監事改選，前會計不交帳本有法定十五天嗎？','協會改選後舊會計沒交憑證，能報縣府嗎？']){
 assert.equal(route(q,a.financeSeparationContext),null,q);
}
const html=fs.readFileSync(__dirname+'/index.html','utf8');
assert.match(html,/window\.verifiedFinanceSeparation\?\.\(q,heldFinanceSeparation\)/);
assert.match(html,/finance-separation\.js\?v=20261201-finance-separation/);
console.log('finance separation routes verified');
