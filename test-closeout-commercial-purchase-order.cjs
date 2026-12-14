const {test}=require('node:test'), a=require('node:assert/strict');
const {commercialPurchaseOrder:f}=require('./property-security-triage.js');
test('frozen #914: later ratification does not displace the statutory filing',()=>{
 for(const q of [
 '商業同業公會先買會館，之後會員大會才追認，還要報主管機關備查嗎？',
 '我們縣商業會先買會館，後來代表大會才追認，還用報備嗎？'
 ]){
  const r=f(q);
  a.match(r?.summary??'',/^要，追認不能取代向主管機關備查。/);
  a.match(r.summary,/特殊需要.*事前授權.*聯席.*仍要提大會追認並報主管機關備查/);
  a.match(r.summary,/事後追認不代表程序已補正/);
  a.ok(r.refs.some(({source})=>source.endsWith('pcode=D0050106&flno=16')));
 }
});
test('no prior approval contrasts with a verified authorization, and an explicit correction changes the actor',()=>{
 let r=f('商業同業公會要買會館，大會之前沒授權，理監事聯席會能不能先買再追認？');
 a.match(r?.summary??'',/沒有.*事前授權，不能.*先買再追認/);
 r=f('更正，不是商業同業公會，是縣商業會買會館，先拿到代表大會授權再由聯席會通過，買完還用報備嗎？');
 a.match(r?.category??'',/^縣市商業會/);
 a.match(r.summary,/特殊需要.*聯席.*追認並報主管機關備查/);
});
test('does not take over other organizations, two actors, sales, pledges or minutes timing',()=>{
 for(const q of [
 '同業公會要買會館，代表先點頭讓理事監事一起辦，辦完還要送回大會嗎？',
 '縣商業會和商業同業公會都買會館，各自大會要追認備查嗎？',
 '商業同業公會要賣會館，能先簽再追認嗎？',
 '商業同業公會不是要買，是把會館抵押，聯席透過事前授權通過，能在大會事後追認嗎？',
 '一般協會買會館，先授權再報備嗎？',
 '商業同業公會買會館，另外問這次大會會議紀錄幾天要送？'
 ])a.equal(f(q),null,q);
});
