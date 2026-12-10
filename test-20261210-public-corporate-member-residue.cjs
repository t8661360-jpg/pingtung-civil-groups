const assert=require('node:assert/strict');
const {publicMemberResidue:r}=require('./association-dissolution-estate.js');
for(const q of [
'換新題：另一個是法院已登記的公益社團法人協會，不是公會，清算剩的錢章程寫全分給自然人會員，照做可以嗎？',
'已登記公益社團法人協會解散，剩下的錢可以分給理監事嗎？',
'公益社團法人已經解散，會員大會同意把清算賸餘分給會員，可以嗎？',
'是公益社團法人，不是商業同業公會，解散剩餘財產章程說發給會員個人可以嗎？']){
 const a=r(q);assert.ok(a,q);assert.match(a.summary,/^不可以/);assert.ok(a.refs.some(x=>x.title==='民法第44條'));assert.equal(a.choices,undefined);
}
for(const q of [
'縣商業同業公會解散清算，剩下的錢能分給會員嗎？',
'公益社團法人協會解散，拿縣府補助買的設備和剩餘財產可以分給會員嗎？',
'我們沒有法院法人登記，協會解散清算賸餘可分給會員嗎？',
'協會是公益社團法人，是否可以辦公益活動？',
'我們不是公益社團法人，解散剩餘可分給會員嗎？',
'已登記社團法人協會，清算剩下的錢可以分給會員嗎？',
'公益社團法人解散財產能否給別的公益法人？']) assert.equal(r(q),null,q);
