const {test}=require('node:test'), a=require('node:assert/strict');
const {formerMemberLiability:f}=require('./cooperative-stock-exit.js');
const q='一般保證責任合作社。社員出社已超過兩年，社在他出社後第5個月就解散。他對出社以前合作社的債務，可以單憑兩年到了主張責任解除嗎？';
test('frozen #945: month five and sixth are within exception; seventh is not',()=>{
 for(const n of [5,6])a.match(f(q.replace('第5','第'+n)).summary,/不能單憑已過兩年.*視為未出社/);
 a.match(f(q.replace('第5','第7')).summary,/不適用六個月內解散.*若確已從出社決定日起經過二年/);
 a.match(f(q.replace('第5個月就解散','可能第5個月就解散')).summary,/請先確認.*解散的日期/);
 a.match(f(q.replace('第5個月就解散','不到半年就解散')).summary,/視為未出社/);
});
test('different debts, date anchors, and limited responsibility',()=>{
 a.match(f(q.replace('保證責任','有限責任')).summary,/以所認股額為限/);
 a.match(f('保證責任合作社，社員已退社一年，一筆債是出社以前就欠的，一筆是出社半年後才有的，合作社還沒解散。兩筆責任一樣嗎？').summary,/兩筆分開.*新債不套.*才一年/);
 a.match(f('合作社，有債權人向退社的社員催款，還要負責嗎？').summary,/先確認合作社登記的責任類型/);
 a.match(f('無限責任合作社社員退社前的債務，退社兩年都沒解散，可以解除責任嗎？').summary,/從出社決定日起算/);
});
test('do not draw conclusion in credit, mixed-capital, or unpaid refund questions',()=>{
 for(const x of [q.replace('一般保證責任合作社','信用合作社'), '一般保證責任合作社減資，債權人可否就出社前債務主張責任？','保證責任合作社欠我的退股款還沒給，我出社後要不要催款？',q+'另問一般協會。'])a.equal(f(x),null,x);
});
