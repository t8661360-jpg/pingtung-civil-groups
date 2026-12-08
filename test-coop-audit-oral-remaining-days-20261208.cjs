const {test}=require('node:test'),a=require('node:assert/strict');
const {route:f}=require('./cooperative-annual-audit-deadlines.js');
const q='我們普通合作社社員大會還有九天，現在才把去年那本帳交給監事審，趕得上嗎？';
test('relative meeting day and actual present submission identify the audit interval',()=>{
 a.match(f(q).summary,/會前9日才送監事會，未達10日/);
 a.match(f(q.replace('九天','十二天')).summary,/會前12日才送監事會，已達10日/);
 const f1=f('普通合作社例行社員大會前九天才給監事會決算，趕得及跟審完能不能直接給縣府，想一起問。');
 a.match(f1.summary,/未達10日.*正式承認後一個月內書面報備/);
});
test('no ordinary deadline hard-coded for unknown organization, unsubmitted, or special cases',()=>{
 a.equal(f(q.replace('普通合作社','一般協會')),null);
 a.equal(f(q.replace('普通合作社','信用合作社')),null);
 a.doesNotMatch(f(q.replace('現在才','以後才'))?.summary??'',/會前9日才送監事會/);
 a.doesNotMatch(f(q.replace('現在才','今天打算'))?.summary??'',/會前9日才送監事會/);
 a.doesNotMatch(f(q.replace('社員大會','依法召集的臨時社員大會'))?.summary??'',/未達10日要求/);
});
test('correction remembers the last ordinary coop but does not invent a reference date',()=>{
 const last=f(q).auditLeadContext;
 const v='更正，其實是十二天前就有送監事會了。還算太晚嗎？';
 a.match(f(v,last).summary,/是「開會前」還是「從今天往前算」.*已達10日/);
 a.match(f('更正，會前十二天已送監事會。',last).summary,/會前12日.*已達10日/);
 a.equal(f(v),null);
 a.equal(f('更正，一般協會十二天前就交監事會。',last),null);
});
