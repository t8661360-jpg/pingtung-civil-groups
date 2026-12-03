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

test('not yet approved: general registration and certified accounts are not interchangeable',()=>{
 const x=r('不是一般協會，是商業同業公會，我們報表現在還沒經會員大會通過，可不可以當成已經報備？');
 a.match(x.summary,/不能.*經會員.*通過.*五月底前/);
 a.match(text(x),/只在大會確因故未能及時召開時走例外/);
 a.match(r('我們是工業同業公會，年度決算尚未經會員代表大會決議通過，但已送出，算正式備查了嗎？').summary,/不能.*正式決算已備查/);
 a.equal(r('一般協會決算還沒經會員大會通過，可不可以當成已經報備？'),null);
 a.equal(r('商業同業公會明年預算還沒經會員大會通過，報表可不可以先送出？'),null);
});

test('oral not voted at the actual assembly must be distinguished from submitted minutes',()=>{
 const q='我們是商業同業公會不是一般協會，年度決算尚未在會員代表大會表決，監事意見書還沒完成，五月底過了，會議紀錄已送。可不可以用五月底舊報表當已備查、等補資料，財務報表和會議紀錄單信要一起補嗎？';
 const x=r(q);a.match(x.summary,/不能.*正式決算已備查/);a.match(text(x),/會議紀錄已送，不能取代年度決算備查/);
 const y=r('商業同業公會，決算不是還沒在會員大會表決，是已經通過，請問五月底備查期限。');
 a.doesNotMatch(y?.title??'',/還沒經大會通過/);
});
