const {test}=require('node:test'),a=require('node:assert/strict'),{route:r}=require('./budget-approval-stages');
test('the question does not override the reported vote or invent a missed meeting',()=>{
 const q='普通社會團體協會的會員大會已召開，工作計畫與年度預算沒有通過。可以改適用因故未能如期召開的例外，先交理監事聯席會通過嗎？';
 const x=r(q);a.match(x.summary,/已經開成並表決未通過.*不能用/);a.match(JSON.stringify(x.steps),/閉會後30日內報/);
 const y=r('更正，不是沒開，是一般協會會員大會已依法開並已通過工作計畫、預算和決算。現在先交縣府，還要重走理監事會追認嗎？');
 a.match(y.summary,/已依法通過.*不重走/);
 a.doesNotMatch(r('一般協會理事會和監事會都通過預算，可先送縣府追認嗎？').summary,/大會未如期開/);
 a.doesNotMatch(r('一般協會會員大會沒開成，預算也還沒通過。可否由雙方先通過再報？').summary,/已經開成並表決未通過/);
 a.match(r('一般協會因故未能如期召開會員大會，理事會和監事會都已通過預算，是否先送縣府備查？').summary,/未如期/);
});
