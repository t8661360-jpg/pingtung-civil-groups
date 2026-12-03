const a=require('node:assert/strict');
const {guildClosingStage:run}=require('./annual-finance-filing.js');
const original='商業同業公會本年度決算，監事還沒審、大會來不及開，幾月前報？是不是先報再追認？';
const variants=[original,'我們工商公會年度結算，監事已審但會員大會還沒法開，財報最慢幾月前送？會開了以後要追認嗎？','我們是商業同業公會，到五月大會恐怕還沒法開，去年決算監事會已審過，縣府最晚何時報，晚一點開會還要把同一份帶去追認嗎？','大會無法如期開，工業同業公會去年決算還是先報再追認？'];
for(const q of variants){
 const r=run(q);
 a.match(r.summary,/監事會.*審核.*先向原主管機關.*五月底.*事後再提.*追認/);
 a.doesNotMatch(r.summary,/追認後才報/);
 a.equal(r.choices,undefined);
}
const prior=run(original).annualFinanceContext;
const correct='不是來不及開，是已經開了、社員說錯應是會員，表決否決了，監事的審核意見還一樣，那我是不是可以補個紀錄就當通過、哪個機關該報、何時送？';
a.match(run(correct,prior).summary,/已開但決算未通過.*不能套/);
a.match(JSON.stringify(run(correct,prior).steps),/15日內分送各會員/);
a.equal(run(correct),null);
for(const q of ['換題，普通合作社社員大會還沒開，決算什麼時候報備？','另外一題，一般協會大會來不及開，決算先報再追認嗎？','我們一般協會大會開了，會員否決年度決算，可以先報？','商業同業公會的大會還沒開，理事任期到了能留任嗎？','不是商業同業公會，而是一般協會，大會沒法開，決算先報嗎？']){
 a.equal(run(q,prior),null,q);
}
console.log('Guild annual-closing colloquial delay, formal review, actual refusal, safe reset and organization contrast passed');
