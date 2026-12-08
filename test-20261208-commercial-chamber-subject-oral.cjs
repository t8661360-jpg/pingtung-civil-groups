const {test}=require('node:test');
const a=require('node:assert/strict');
const {route}=require('./commercial-chamber-join.js');
test('否定公司、店家時仍應直接回答公會本身的入會義務',()=>{
 for(const q of ['商業同業公會一定要加入商業會會員嗎','屏東的商業同業公會自己要不要加入屏東縣商業會？不是問店家。','公會本身是不是也要進縣商業會？我不是問公司要加入哪裡。']){
  const r=route(q);a.match(r.summary,/同業公會.*第55條第1款應加入/);a.match(r.steps[0][1],/第63條第2項.*不能直接套/);
 }
});
test('明示公會及已開業公司各有入會身分，不把公會當公司',()=>{
 const r=route('甲是屏東縣內已成立的商業同業公會，乙是同業開張的公司，縣內有相符公會。兩邊分開講，各該加入誰？乙是不是也得另直接加入縣商業會？');
 a.match(r.summary,/甲是公會本身，應加入.*乙應加入該公會.*不因甲入會/);
 a.match(r.steps[1][1],/開業後一個月/);
 for(const q of ['公司要不要加入屏東縣商業會，尚未確認有沒有對應公會？','一般協會不是商業同業公會，是否一定得加入屏東縣商業會？','商業同業公會自己一定要加入縣商業會嗎？還有理事代表要怎麼選？'])
  a.equal(route(q),null,q);
});

{
 const a=require('node:assert/strict'), f=require('./commercial-chamber-join.js').localMembershipActors;
 const plain=f('不是開店那一家，是我們這個同行公會自己啦，縣裡那個商會一定得入嗎？');
 a.match(plain.summary,/如果你說的是依法成立的縣內商業同業公會/);
 a.match(plain.summary,/要加入縣商業會的是公會自己/);
 const named=f('屏東縣的商業同業公會是團體本身，不是商家。公會成立後是否一定要加入屏東縣商業會？');
 a.match(named.summary,/^是。屏東縣商業同業公會本身應加入/);
 const notMonthly=f('我不是問店家喔，是我們同行那個公會還沒進縣商會，縣府會每個月開罰嗎？');
 a.match(notMonthly.summary,/不由商業會按月開罰/);
 a.equal(f('不是問商家，我們是工會自己要不要加入縣商會？'),null);
}
