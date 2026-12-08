'use strict';
const assert=require('node:assert/strict');
const test=require('node:test');
const {route}=require('./cooperative-annual-audit-deadlines.js');

test('formal, oral, and negated notice ask for the ten-day review lead',()=>{
 for(const q of [
  '普通合作社年度決算的法定書類已由理事會編好，社員大會開會前幾天送監事會審？',
  '請教一般合作社，明明帳都做好了，社員開年會開會前最晚要提早幾天送給監事看？',
  '不是問通知社員，我是問理事會把今年的決算送交監事會審核，普通合作社開社員大會前要留幾天？'
 ]){
  const r=route(q);assert.match(r.summary,/10日前/);assert.doesNotMatch(r.summary,/7日|1個月|一個月/);
 }
});
test('same-day delivery is enough for notice timing and late for review',()=>{
 const r=route('普通合作社社員大會開會前八天，理事會才給監事年度決算，同天也用書面把議程通知社員。一般通知和送審各有沒有趕上？正式承認後幾天向縣府報？');
 assert.match(r.summary,/會前8日才送監事會，未達10日/);
 assert.match(r.summary,/會前8日通知社員，時間已達7日/);
 assert.match(r.summary,/正式承認後一個月/);
});
test('different relative clocks apply separately in the reversed comparison',()=>{
 const r=route('普通合作社開例行社員大會，會前六天通知社員，開社員大會前十一天給監事年度決算。兩者有沒有趕上？');
 assert.match(r.summary,/會前11日才送監事會，已達10日/);
 assert.match(r.summary,/會前6日通知社員，不到7日/);
});
test('actual extraordinary call is an exception, not a general exemption from notice',()=>{
 const r=route('普通合作社依法另召臨時社員大會，會前八天送年度決算給監事，同天通知社員。兩者有沒有趕上？');
 assert.match(r.summary,/臨時社員大會.*不硬套.*10日/);
 assert.match(r.summary,/會前8日通知社員，時間已達7日/);
});
test('credit cooperative and mere filing are not diverted to this lead-time answer',()=>{
 assert.equal(route('信用合作社開社員大會前八天才送監事決算，還有幾天？'),null);
 const r=route('普通合作社的年度法定書類，經社員大會承認後，最晚幾天報給主管機關？');
 assert.match(r.summary,/1 個月/);
 assert.doesNotMatch(r.summary,/送審及社員通知/);
});

test('linked review, member notice, return and filing are all addressed',()=>{
 const r=route('另外普通合作社，這次定期社員大會。我們會前8天把年度決算交監事，也於同一天書面通知社員並附上事由議程。送監事來不來得及、通知夠不夠、監事要幾天前還給理事會、大會正式承認後多久書面備查？');
 assert.match(r.summary,/未達10日/);
 assert.match(r.summary,/已書面通知並附事由及議程，時間也已達7日/);
 assert.match(r.summary,/開會3日前送還理事會/);
 assert.match(r.steps.flat().join(' '),/全體監事連署/);
 assert.match(r.summary,/正式承認後一個月/);
});

test('a given unapproved outcome is not replaced with a general filing countdown',()=>{
 const r=route('普通合作社這次定期社員大會，開會前八日送年度決算給監事，會前八日書面通知社員並載明事由與議程。決算未正式表決。送審夠不夠，大會正式承認後幾天報備？');
 assert.match(r.summary,/未達10日.*還沒有開始算一個月/);
});
