const {test}=require('node:test'),a=require('node:assert/strict'),{professionalNumericCap:r}=require('./representative-proxy-cap.js');
test('職業團體依親到三分之一進位捨去，不拿總數當分母',()=>{
 const formal='適用人民團體法第38條的職業團體會員大會，全體63位會員、本人到30位，有22份書面委託，總代理上限21位嗎？';
 for(const q of [formal,'我們是自由職業這類公會，不是勞工工會，全體六十三個會員，來了三十位，還有二十二張代開會委託，上限到底多少？','不是說只有22人到，是22份書面代理；本人30、全體63，適用人民團體法的職業團體會員大會可以全算嗎？'])a.match(r(q)?.summary??'',/30 人.*上限 10 人.*22 份.*12 份/,q);
 const prev=r(formal).proxyCapContext;
 a.match(r('更正，書面代理只有10份。是剛好沒超過嗎？',prev).summary,/上限 10 人.*10 份.*未超過/);
 a.match(r('職業團體會員大會有12份代理，現在缺親到總數，可全採？').summary,/還缺.*親自到場/);
 for(const q of ['商業同業公會會員大會親到30出席、代理22份，上限？','職業團體理事會親到30人，有22份代理，上限？','醫師公會會員大會親到30，有22份代理，上限？'])a.equal(r(q),null);
});
