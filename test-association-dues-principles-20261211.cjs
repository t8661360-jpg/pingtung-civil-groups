const {test}=require('node:test'), a=require('node:assert/strict');
const {duesPrinciples:f}=require('./association-fee-charter');
test('口語和否定仍對準兩筆會費',()=>{
 for(const q of ['我們一般協會，加入那筆跟每年那筆錢，收多少、怎麼繳，是不是都得寫在章程？','不是問費用收不收，我們一般協會是在問怎麼繳跟收多少要寫在哪裡。'])a.match(f(q).summary,/標準及繳納方式，都要寫進章程/);
});
test('混問理事會辦理退費不能搶答',()=>{
 const x=f('我們是一般協會，入會費、年費怎麼訂？大家想退一部分費用，可以讓理事會訂好就直接退嗎？');
 a.match(x.summary,/寫進章程[\s\S]*還不能直接退/);
});
test('退費原則有無經大會通過不同',()=>{
 a.match(f('我們是一般協會，退費原則理事會訂好了，會員大會也已經通過，可以照原則辦理嗎？').summary,/可以依/);
 a.doesNotMatch(f('一般協會的退費原則已由理事會訂，會員大會還沒通過，可以退費嗎？').summary,/可以依/);
 a.match(f('一般協會的退費原則理事會已訂，不清楚會員大會有沒有通過，可以退嗎？').summary,/先看/);
});
test('不同團體、調費及退會不攔',()=>{
 for(const q of ['商業同業公會要把年費標準寫進章程嗎？','一般協會會員退會可以退還會費嗎？','一般協會想調高入會費、年費，怎麼修章？'])a.equal(f(q),null);
});
