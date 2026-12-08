'use strict';
const a=require('node:assert/strict'),test=require('node:test'),r=require('./guild-meeting-records').uncertainRecordScope;
const q='我們團體的會員大會已確實閉會，不知道立案類型是一般協會還是商業同業公會。會議紀錄應該幾天內報主管機關？';
test('uncertain organization gives both checked clocks and remembers the closed assembly',()=>{
 const x=r(q);
 a.match(x.summary,/閉會後30日.*會後15日/);
 a.equal(x.choices.length,2);
 const assoc=r(x.choices[0].question,x.guildRecordsContext);
 a.match(assoc.summary,/閉會後30日/);a.doesNotMatch(assoc.summary,/15日/);
 const commerce=r(x.choices[1].question,x.guildRecordsContext);
 a.match(commerce.summary,/會後15日.*各會員.*目的事業主管機關/);a.doesNotMatch(commerce.summary,/30日/);
 a.equal(r(x.choices[0].question),null);
});
test('negative organization correction leaves only the affirmed organization',()=>{
 const x=r(q),y=r('更正，我查到立案證書寫一般社會團體（協會），不是商業同業公會。大會確實已閉會，紀錄多久報？',x.guildRecordsContext);
 a.match(y.summary,/閉會後30日/);a.doesNotMatch(y.summary,/15日/);
});
test('do not assume closure, or intercept a known new guild meeting',()=>{
 a.equal(r(q.replace('已確實閉會','還沒正式閉會')),null);
 a.equal(r('重新問，屏東商業同業公會已開完會員代表大會及理事會，紀錄多久送？'),null);
 a.equal(r('比較兩家：一般協會與商業同業公會的會員大會都已閉會，紀錄怎麼報？'),null);
});
