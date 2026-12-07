'use strict';
const {test}=require('node:test'), a=require('node:assert/strict'), f=require('./annual-finance-assembly-branches');
test('公會遲未開大會且明問期限，仍先交代通常五月底，再說先報及事後追認',()=>{
 for(const text of [
  '商業同業公會本年度決算，監事還沒審、大會來不及開，幾月前報？是不是先報再追認？',
  '屏東的商業同業公會去年決算還沒給監事看，會員大會來不及開。一般報備到幾月，這種情形要先通知主管機關還是先讓大會追認？',
  '不是一般協會，我們是屏東縣商業會。年度決算原本要提的會員大會不能如期開，什麼時候報主管機關？先報還是事後大會追認再報？'
 ]){
  const r=f(text);
  a.match(r?.summary??'',/通常在次年五月底前報備.*先報主管機關.*再提大會追認.*不要自行認定期限順延/);
  a.match(JSON.stringify(r.steps),/3 個月.*監事會審核/);
 }
 const wrong=f('商業同業公會的年度決算，會員大會確實開完但表決未通過。可以當成沒開先報，還是要重新審理？');
 a.doesNotMatch(wrong?.summary??'',/通常在次年五月底前報備/);
 const s=f('一般協會的年度決算，會員大會來不及開，可否先報縣府再追認？');
 a.doesNotMatch(s?.summary??'',/五月底/);a.match(JSON.stringify(s?.steps??[]),/追認後再報主管機關/);
});
