const test=require('node:test'),a=require('node:assert/strict'),{route}=require('./cooperative-liquidation-residue.js');
const begin=/清算人就任後15日/,finish=/清算事務終結後20日/;
function say(q){const r=route(q);return {r,text:r.steps.map(x=>x[0]).join('\n')};}
test('colloquial start and negated finish do not start the final report clock',()=>{
 for(const q of [
  '我們合作社大會選的那個清算人剛上工了，還沒結束清算。現在要在多久內把姓名、住哪裡和上工日送主管機關？',
  '不是問合作社清算完的報告，是社員大會選的那位清算人剛就任，幾天內要送就任資料？']){
  const x=say(q);a.match(x.text,begin);a.doesNotMatch(x.text,finish);a.match(x.r.summary,/15日內向主管機關/);
 }
});
test('two clocks when both are asked, a second report when selected by court only',()=>{
 const q='同一個由社員大會選任的合作社清算人想問：一開始向誰陳報、哪些欄位要附、等清算事務全部結束後是不是重新起算另一個期限？';
 const x=say(q);a.match(x.text,begin);a.match(x.text,finish);
 const c=say('更正，其他條件都一樣，只改成那位合作社清算人由法院選任，不是社員大會選任。就任資料除了主管機關還要不要另送法院？');
 a.match(c.r.summary,/也應向法院陳報備查/);a.doesNotMatch(c.text,finish);
 const non=say('合作社清算人剛就任，是社員大會選的，不是法院選任。就任資料還要報法院嗎？');
 a.match(non.r.summary,/不用另外送法院/);
 const final=say('另問普通合作社，清算事務終結後幾天內要送報告書？');
 a.match(final.text,finish);a.doesNotMatch(final.text,begin);
});
