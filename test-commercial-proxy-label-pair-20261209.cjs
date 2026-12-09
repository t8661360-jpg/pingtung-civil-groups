const {test}=require('node:test'),a=require('node:assert/strict');
const {quant,proxyRoute}=require('./meeting-proxy-by-organization.js');
test('commercial compact column pair binds the value after the personal attendance label',()=>{
 for(const q of ['商業同業公會會員代表大會，當場60人親到30且代理16，能否都計？','商業同業公會大會，應到六十人親到三十，代理十六，最多算幾份？','商業同業公會大會，總共60位代表親自到場30位，另有代理16份，能全部算嗎？']){
  const n=quant(q.normalize('NFKC'));
  a.equal(n.present,30,q);a.equal(n.papers,16,q);
  a.match(proxyRoute(q).summary,/不能把 16 份全算進去.*30 人親自出席.*上限 15 人/);
 }
});
test('preserves unambiguous person-before-label and does not read numbers from a different group',()=>{
 a.equal(quant('商業同業公會60人親到,有16份委託書').present,60);
 a.equal(quant('商業同業公會60人親到,代理16').papers,16);
 a.equal(quant('一般協會當場60人親到30且代理16').papers,null);
 a.equal(proxyRoute('普通合作社會員大會，當場60人親到30且代理16，能否都計？'),null);
});
