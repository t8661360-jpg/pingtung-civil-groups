const test=require('node:test'),assert=require('node:assert/strict');
const {formerMemberLiability:f}=require('./cooperative-stock-exit');
const a='一般保證責任合作社。社員出社已超過兩年，社在他出社後第5個月就解散。他對出社以前合作社的債務，可以單憑兩年到了主張責任解除嗎？';
test('six-month exception before and after statutory boundary',()=>{
 assert.match(f(a).summary,/不能單憑已過兩年.*第 5 個月.*視為未出社/);
 assert.match(f(a.replace('第5個月','第6個月')).summary,/視為未出社/);
 assert.match(f(a.replace('第5個月','第7個月')).summary,/不適用六個月.*原則上解除/);
});
test('old and new debts, one year and oral exit',()=>{
 assert.match(f('我以前是保證責任合作社社員，出去才一年，這筆債是我人還在的時候就欠下的。我出社就完全不用管了嗎？社還沒解散。').summary,/才一年/);
 const x=f('保證責任合作社，社員已退社一年，一筆債是出社以前就欠的，一筆是出社半年後才有的，合作社還沒解散。兩筆責任一樣嗎？');
 assert.match(x.summary,/兩筆分開.*新債不套/);
});
test('limited, missing dates and adjacent duties stay distinct',()=>{
 assert.match(f(a.replace('保證責任','有限責任')).summary,/不能用第31條/);
 assert.match(f('一般保證責任合作社，有債權人催款，我退社後應否負責？').summary,/先確認/);
 assert.equal(f(a.replace('保證責任','信用')),null);
 assert.equal(f('一般保證責任合作社減資，債權人可否主張責任？'),null);
 assert.equal(f('保證責任合作社欠我的錢是退股款還沒給，我出社後要不要自己催款？'),null);
});
