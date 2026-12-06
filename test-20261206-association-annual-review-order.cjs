const assert=require('node:assert/strict'),test=require('node:test'),route=require('./association-annual-review-order');
const text=a=>[a.summary,...a.steps.flat()].join(' ');
test('同義、否定合作社與先表決後補審，皆回到年度決算程序',()=>{
 for(const s of ['一般社會團體，年度收支決算報告未經監事會審核，不可以先提會員大會通過，對嗎？','咱協會去年收的花的還沒給監事看，能先丟給會員開會表決、以後再補審嗎？','不是合作社，是普通協會。去年決算先送會員大會表決，等之後監事看過，這個程序可以嗎？','咱協會舊年那本收支總帳，監事還沒看過，可不可以讓會員先決定，再讓監事補看？']){
  const a=route(s);assert.match(a.summary,/不能把監事會審核留到大會表決之後/);assert.match(text(a),/年度終了後三個月內編造/);assert.match(text(a),/大會通過，再報主管機關/);
 }
});
test('未舉行要直接說未起算；更正已審核，不改成會員已通過',()=>{
 const a=route('一般協會去年決算沒先經監事會審核，大會還沒開並且延期，決算能不能跳過監事、會議紀錄三十日有沒有開始跑、報表本身何時編好？');
 assert.match(a.summary,/30日還沒起算/);assert.match(text(a),/大會延期不會把這個編造期限改從開會日算/);assert.match(text(a),/大會追認，再報主管機關/);
 const b=route('更正，只更正監事會已依法審核，其他照舊，現在可以報成會員已通過嗎？',a.associationAnnualReviewContext);
 assert.match(b.summary,/監事會已審核.*不能報成會員大會已通過/);assert.match(b.summary,/30日還沒起算/);
});
test('無團體／報表種類、跨公會、個資、其他年度問題不搶答',()=>{
 for(const s of ['我們團體收支報表何時送？','商業同業公會已通過年度決算，哪個月底前報主管機關？','普通協會年度決算還沒交監事，能先過大會嗎？順便要問會員電話可否公告？','一般協會跟普通合作社都在談決算跟監事審核，通過了可以送哪裡？','一般協會只問期中收支，不是決算。這個月的收支報表監事先審嗎？']){
  assert.equal(route(s),null);
 }
});
