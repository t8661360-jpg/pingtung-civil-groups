'use strict';
const {test}=require('node:test');
const a=require('node:assert/strict');
const {route}=require('./commercial-member-business-stages');
test('十個月暫停、明確否定廢業和欠費時，先直答會籍仍在',()=>{
 const x=route('不是永久歇業，也不是欠會費。商業同業公會的會員商號只暫停十個月，公會可以直接除籍嗎？');
 a.equal(x.commercialMemberBusinessContext.cases[0].state,'short');
 a.match(x.summary,/不會自動失去會籍/);
 a.match(x.steps[0][1],/不能依第65條/);
 a.ok(x.refs.some(ref=>ref.source.endsWith('65')));
});
test('真正的歇業、實際欠費與不同組織不被暫停分支吞掉',()=>{
 for(const q of [
  '商業同業公會會員不是永久歇業，後來主管機關確認已廢業，之前停業十個月，可以直接除籍嗎？',
  '不是問永久關店，商業同業公會會員確實欠會費九個月，並收到警告，能先停權嗎？',
  '不是欠會費。合作社的社員只停業十個月，會籍會自動註銷嗎？'
 ]) a.notEqual(route(q)?.commercialMemberBusinessContext?.cases?.[0]?.state,'short',q);
 const y=route('不是永久停業，只是商業同業公會的公司會員暫停營業已滿一年仍未復業，能直接刪名嗎？');
 a.equal(y.commercialMemberBusinessContext.cases[0].state,'full');
 a.match(y.steps[0][1],/原發證機關/);
});
