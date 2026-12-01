const assert=require('node:assert/strict');
const {coopClosing}=require('./annual-finance-filing');
const q='我們是一般合作社，不是協會。社員大會還沒過決算，監事已經簽名，現在就先報可以嗎？多久前要把表給監事，報備一個月又從哪天開始？';
const a=coopClosing(q);
assert.match(a.summary,/還沒承認決算.*不能.*社員大會承認後一個月/);
assert.match(a.steps.flat().join(' '),/十日前送監事會.*七日前以書面.*三日前送還理事會.*不從監事簽名/);
assert.equal(a.refs.length,2);
assert.match(coopClosing('一般合作社年終決算要報主管機關，社員大會紀錄跟監事簽署審核的日期不同，七天、十天和一個月各算哪天？').summary,/社員大會承認後一個月/);
assert.match(coopClosing('一般合作社的年度結算要先給監事還是先通知社員？若已過了開會通知的日期還能怎麼做？').steps.flat().join(' '),/暫緩/);
assert.match(coopClosing('那大會昨天通過了，還是看監事會簽的那天嗎？',a.coopClosingContext).summary,/已正式承認.*不從監事簽署日算/);
assert.match(coopClosing('如果是臨時社員大會，還是要十天前送監事會嗎？',a.coopClosingContext).steps.flat().join(' '),/不是所有召集、審核和備查規則自動免除/);
for(const other of ['換個問題，佳冬鄉有幾個文化團體？','更正，是信用合作社。社員大會承認決算多久後報主管機關？','我們不是一般合作社，是社區發展協會；會員大會審決算用合作社的十天和一個月嗎？','合作社社員大會決算決議程序違法，多久能撤銷？','合作社的年度預算報主管機關要多久？','協會的理事會換人，年度決算要怎麼送主管機關？']){
 assert.equal(coopClosing(other,a.coopClosingContext),null,other);
}
