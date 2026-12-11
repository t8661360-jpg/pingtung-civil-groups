'use strict';
const a=require('node:assert/strict'),test=require('node:test'),r=require('./election-incident-clock').route;
const coop='普通合作社選舉結果昨天宣布，今天想寫給主管機關，選舉結果異議還能走嗎？';
test('an explicit negated absence followed by affirmed presence is attendance',()=>{
 for (const q of ['不是沒到，是有在場，只是散會才問：','本人並非沒有出席，而是親自到場，但','更正：我不是沒去，是我有到場。']) {
   const x=r(q+coop);
   a.equal(x.ballotIssueContext.attendance,'yes');
   a.match(x.summary,/當場向(?:會議)?主席/);
 }
});
test('negated presence with affirmed absence keeps the mailed objection route',()=>{
 for (const q of ['不是有在場，而是沒有出席，','更正：我不是有到場，是我沒去。','我昨天完全沒有出席。']) {
   const x=r(q+coop);
   a.equal(x.ballotIssueContext.attendance,'no');
   a.match(x.summary,/三日.*郵戳/);
 }
});
test('no fact and a cross-organization contrast do not inherit an attendance assertion',()=>{
 const x=r('我還沒說有沒有出席，'+coop);
 a.equal(x.ballotIssueContext.attendance,'unknown');
 a.equal(x.choices.length,2);
 a.equal(r('不是沒到，是有在場，只是散會才問：一般協會昨天宣布選舉結果，今天想寫異議，可以嗎？'),null);
});
