const a=require('node:assert/strict'),test=require('node:test'),{guildClosingStage:r}=require('./annual-finance-filing');
const july='換一題，我們是商業同業公會，去年收入今年才收到，大會在七月，決算已經通過只剩會議紀錄，決算跟紀錄期限一樣嗎？';
const plain='我們不是協會，是商業同業公會，五月底前大會來不及開，監事還沒留下書面審核，可以先送嗎，開完記錄另外送嗎？';
const text=x=>[x?.summary,...(x?.steps??[])].flat().join(' ');
test('July commercial guild: distinguish accounts, late prior filing and distribution of minutes',()=>{
 const x=r(july);a.match(x.summary,/五月底前.*會後15日內/);a.match(text(x),/先核對為何不能及時開.*是否先報/);
 a.match(text(x),/分送各會員.*團體主管機關、目的事業主管機關/);
 a.match(text(r(july+'沒有先報。')),/向原主管機關說明/);
 a.match(text(r(july+'之前已先報備。')),/保存先報的收件/);
});
test('written review is not voting method: refusal afterward is not a late meeting',()=>{
 const x=r(plain);a.match(x.summary,/不能跳過監事審核/);a.match(text(x),/會議紀錄另算15日/);
 const y=r('更正，已經開了但是沒有表決通過，原本的送件是不是可以先當正式決算？',x.annualFinanceContext);
 a.match(y.summary,/不能把決算當正式通過報備.*不是.*追認例外/);
});
test('ordinary association and industrial association do not inherit the commercial records rule',()=>{
 a.equal(r(july.replace('商業同業公會','一般協會')),null);
 a.doesNotMatch(text(r(july.replace('商業同業公會','工業同業公會'))),/各場會議後15日內/);
});
