const {test}=require('node:test'),a=require('node:assert/strict'),{route:r}=require('./cooperative-annual-audit-deadlines');
test('do not file or start the clock when annual books were not acknowledged',()=>{
 const h='普通合作社定期社員大會已經開完，不過年度書類沒有獲得承認。能不能送成已承認，一個月開始算了嗎？';
 a.match(r(h).summary,/不能報成已承認，也還沒開始算/);
 a.match(JSON.stringify(r('普通合作社的定期社員大會確實開了但沒承認年度書類，會前也只有五天才送監事會。一個月開始算嗎？').steps),/不足十日/);
 a.match(r('普通合作社會是開完了，但去年那本帳大會不給過，這樣現在就得在一個月內報成已過嗎？').summary,/還沒開始算/);
 a.match(r('普通合作社社員大會已經依法承認年度書類，一個月從哪天算？').summary,/承認後 1 個月內/);
 a.doesNotMatch(r('普通合作社年度書類想先問：若還沒承認，一個月如何起算？').summary,/也還沒開始算/);
 assertNull();
 function assertNull(){a.equal(r('信用合作社年度書類尚未獲承認，在一個月內如何報主管機關？'),null)}
});
