const test=require('node:test'),assert=require('node:assert/strict');
const charter=require('./association-charter-tally-order.js'),ordinary=charter.ordinaryAgenda;
test('explicitly replaces commercial context, calculates independent numbers only',()=>{
 let r=ordinary('換一題，不是商業會，是一般協會，會員四十，出席二十，贊成二十，普通提案可以通過嗎？',{kind:'ordinary-vs-charter',total:500,att:500,yes:499});
 assert.match(r.summary,/至少 21 人.*沒有成會/);
 r=charter('換題，不是公司或公會。我們一般協會還沒到法院登記，會員大會改章程，四十名會員、二十六人到、二十票同意，可以嗎？',{kind:'association-charter-tally-order',state:'member',total:70,attended:50,yes:36});
 assert.match(r.summary,/26 人出席至少 18 票同意；20 票達同意票門檻/);
 assert.equal(charter('換題，不是公司或公會，合作社和一般協會一起改章程，四十名社員、二十六人到、二十票同意，可以嗎？'),null);
});
