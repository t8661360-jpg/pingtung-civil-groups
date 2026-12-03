'use strict';
const assert=require('node:assert/strict');
const joint=require('./association-meeting-record-scope'),coop=require('./cooperative-assembly-calendar');
const q=["一般協會同一晚分兩次開，第一場大會有當選結果、後一場監事會換主席，兩份紀錄能不能合寫、主管機關都同一天起算嗎？","一般協會今晚分兩次開，頭一場會員大會議決，後一場監事會改分工，紀錄到底合併還是各寫，逾期報哪份？","理事會早上先開，監事會下午另開，我們協會要留幾份紀錄，可以由理事把監事簽到一起代寫嗎？","更正，只有一場正式理監事聯席，不是分兩次，出席的理事跟監事能合起來算過半嗎？","另案普通合作社：大會出席人數不足，已改日期，財報十日前給監事但新日期提前，七天通知與一個月報備怎麼分？","補充，我說的是年度社員大會提前，不是另開臨時會，新的會期距送監事會只剩八天，七天的通知和報備還是分開嗎？","另案，普通合作社社員大會決議程序違法，我是社員，想在一個月內提出異議，如何處理？","一般協會會員大會紀錄逾期，現在要怎麼補？","信用合作社社員代表大會改時間，財報期限是多久？","記帳士公會改選後，主管機關只報地方可不可以？"];
for(let i=0;i<3;i++){const r=joint(q[i]);assert.match(r?.summary??'',/分別製作會議紀錄/,q[i]);}
const j=joint(q[3],joint(q[2]).meetingRecordsScopeContext);assert.match(j.summary,/各自計算/);
const c=coop(q[4]);assert.match(c?.summary??'',/10日.*7日.*3日.*一個月/);
assert.match(coop(q[5],c.cooperativeAssemblyCalendarContext)?.summary??'',/10日.*7日.*3日.*一個月/);
assert.equal(coop(q[6],c.cooperativeAssemblyCalendarContext),null);
for(let i=7;i<=9;i++){assert.equal(coop(q[i]),null);assert.equal(joint(q[i]),null);}
assert.equal(joint('有兩場會議想今天排，合作社理事會監事會能不能一起做紀錄？'),null);
