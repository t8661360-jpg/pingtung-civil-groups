const test=require('node:test'),a=require('node:assert/strict'),{reportingPeriodFirst:f}=require('./association-finance-meeting-month.js');
test('annual only followup separates statement period, board production and minutes deadlines',()=>{
 const v=f('更正，我只問去年：從一月到哪天、理事會幾月底要編、會議紀錄送件多少天？',new Date(),true);
 a.match(v.summary,/1月1日至12月31日.*3月31日/);a.match(JSON.stringify(v.steps),/閉會後30日/);a.doesNotMatch(v.summary,/期中/);
});
test('explicit association reordering with negated interim',()=>{
 const v=f('一般協會，不是問今年期中：會員大會紀錄要多久送縣府？上年度決算從一月算到哪天，理事會又是幾月要編好？');
 a.match(v.summary,/1月1日至12月31日/);a.match(JSON.stringify(v.steps),/閉會後30日/);
});
test('cannot guess group after topic switch or pull in cooperative rules',()=>{
 for(const q of ['另問，去年從一月算到哪天，理事會幾月編好，會議紀錄何時報？','我們是合作社，去年決算從一月算到哪天，理事會幾月編好，社員大會紀錄何時報？'])a.equal(f(q,new Date(),true)?.title==='年度區間、編造、會議紀錄分開算',false);
});
