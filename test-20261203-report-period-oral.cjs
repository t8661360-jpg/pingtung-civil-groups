const a=require('node:assert/strict'), test=require('node:test'),{reportingPeriodFirst:r}=require('./association-finance-meeting-month');
const now=new Date('2026-12-03T03:40Z');
const q1='一般協會打算民國116年6月開大會，去年正式的收支是從幾月到幾月，做完後是不是三月底就要送縣府？';
const q2='換個講法，我們116年6月要開一般協會會員大會，去年年度報表做到12月還是做到今年5月？如果想報今年截至5月底的收支可不可以放一起？';
const all=x=>[x?.summary,...(x?.steps??[])].flat().join(' ');
test('June annual cutoff and month are separate and period does not require meeting type',()=>{
 for(const q of [q1,q2])a.match(all(r(q,now)),/民國115年1月1日至12月31日.*三月底不是通用送件期限/);
 a.match(all(r(q2,now)),/可另列民國116年1月1日至5月底/);
 const more=r('不是要送表格。我還沒確定是會員大會還是理事會，但去年決算從哪天到哪天可以先講嗎？',now,true);
 a.match(more.summary,/1月1日至12月31日.*不用先決定開哪種會/);
});
test('cross-year receipt, advance rent correction and minutes stay separate',()=>{
 const x=r('我們一般協會七月要開會員大會，去年有一筆收入是針對去年活動、今年才收到，去年決算跟今年期中怎麼列，會開完後幾天要送紀錄？',now);
 a.match(all(x),/去年已確定有權收取/);
 a.match(all(x),/閉會後30日內.*不等款項/);
 const y=r('更正，不是去年的款，今年先拿到明年場租，這樣跟去年決算是不是要分開，七月大會日期還不知道，可以先講哪些？',now,true);
 a.match(all(y),/預收款/);
 a.doesNotMatch(all(y),/今年收款沖銷應收/);
});
test('other organization, prior-year supplementary filing and notice workflow not captured',()=>{
 for(const q of [q1.replace('一般協會','商業同業公會'),q2.replace('一般協會','普通合作社'),q1+'還要補報兩年前的決算',q1+'開會通知要寄給誰？'])a.equal(r(q,now),null);
});

test('a correction to interim receipts uses the stated closed-through day, not the preceding board topic',()=>{
 const q='更正不是決算，是期中收支報告，本來想填到今天，但最近帳只結到四月三十，大會五月開要怎麼填？';
 a.match(r(q,now,false).summary,/1月1日至4月30日.*不用填到今天/);
 a.match(r('一般協會期中收支，帳已結至六月二十日，七月要開大會，怎麼列？',now,false).summary,/1月1日至6月20日/);
 for(const q of ['普通合作社期中收支帳只結到四月三十，要怎麼填？','一般協會期中收支，帳已結至四月三十一日，要怎麼填？','一般協會期中收支報告，帳四月還沒結，要怎麼填？'])a.notEqual(r(q,now,false)?.title,'期中表填到最後已結帳日');
});
