const assert=require('node:assert/strict');
const {route}=require('./meeting-objection-path');
const {coopClosing}=require('./annual-finance-filing');
const cases=[
 '一般合作社，社員大會承認了決算，不是要撤銷決議，我想知道理事會何時報主管機關，開會前多久要把決算交監事？',
 '社員大會通過年度決算，報送縣府有期限嗎？我們是普通合作社。不問撤銷決議。',
 '一般合作社社員大會已承認決算。我只問多久報備，不是討論撤銷決議。'
];
let latest;
for(const q of cases){
 assert.equal(route(q),null,q);
 latest=coopClosing(q);
 assert.match(latest.summary,/已正式承認年度決算.*承認後一個月內/);
 assert.match(latest.steps.flat().join(' '),/十日前送監事會/);
}
const f='那不是要申請撤銷決議，是從監事簽名那天還是大會正式通過才算？';
assert.equal(route(f),null);
assert.match(coopClosing(f,latest.coopClosingContext).summary,/社員大會承認後一個月|承認後一個月/);
const remedy='我的一般合作社社員大會決算程序違法，要如何撤銷決議？';
assert.match(route(remedy).summary,/請求撤銷/);
assert.equal(coopClosing(remedy),null);
const both='一般合作社社員大會決算程序違法，我想撤銷決議，同時也要知道什麼時候報備。';
assert.match(route(both).summary,/請求撤銷/);
assert.equal(coopClosing(both),null);
const credit='更正，這是信用合作社，不是一般合作社。社員大會承認決算後多久備查？';
assert.equal(coopClosing(credit,latest.coopClosingContext),null);
