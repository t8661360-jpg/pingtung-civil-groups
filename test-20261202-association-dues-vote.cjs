'use strict';
const assert=require('node:assert/strict');
const {duesVote}=require('./association-dues-vote');
const text=a=>[a.summary,...a.steps.flat()].join('\n');
for(const q of ['我們是一般協會，不是公會。會員今年會費都還沒到期，理事會說直接刪名。他能投票嗎？','我問協會，不是合作社。會費繳費日還沒到，理事會卻說我欠費、停我權、也不算會員，要選理事時還不給票。停權跟除名是一樣的嗎？','協會要改選不給我領票，說要停權，但繳費期限還沒到，怎麼辦？']){
 const a=duesVote(q);
 assert.match(a.summary,/還沒到期/);
 assert.match(text(a),/15日前/);
 assert.match(text(a),/姓名下註明/);
}
const a=duesVote('協會章程寫連欠兩年才視為退會。我只晚繳一個月，總幹事把我從改選的選舉人名冊刪掉，我可以先補錢、要求看為什麼刪掉嗎？');
assert.match(a.summary,/未達章程/);
assert.match(text(a),/書面請求查閱/);
assert.match(text(a),/補繳不保證/);
assert.match(duesVote('那如果我今天補繳，當天就可以領票嗎？',a.associationDuesVoteContext).summary,/本次選舉/);
assert.equal(duesVote('那如果我今天補繳，當天就可以領票嗎？'),null);
const three=duesVote('協會要改選，章程說兩年沒繳會自動退會。一個人已經兩年沒繳，一個人只晚三個月，另一人是被理事會說違規除名；這三個人誰要放進名冊、誰能投票、哪個要會員大會表決？');
assert.match(three.summary,/分開/);
assert.match(text(three),/已符合且退會已生效/);
assert.match(text(three),/過半數出席，出席者三分之二以上/);
assert.match(duesVote('協會章程有合法停權規定，我已停選權，但還是會員，改選名冊能整筆刪掉嗎？').summary,/不能把他的姓名從名冊整筆刪掉/);
for(const q of ['不是協會，是一般合作社。社員欠股金又被除名，能投票嗎？','不是協會，是職業工會。會員欠費被除名，能投票嗎？','這題我要換題：協會章程修正後會費調漲，通知要提前幾天？','我們協會人沒欠會費，是本人書面聲明退會，理事席次如何遞補？','普通協會核定財務年度預算，已經由監事會審核，會員大會四十個人到二十一人，可以表決嗎？']) assert.equal(duesVote(q,a.associationDuesVoteContext),null);
console.log('會費、會籍與選舉名冊 regression pass');
