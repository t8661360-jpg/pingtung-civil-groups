const {test}=require('node:test'),a=require('node:assert/strict'),r=require('./coop-supervising-officer.js');
test('actual administrative supervision of own cooperative matters',()=>{
 const x=r('我們是普通合作社，我是社員，也剛好是縣府負責監督我們這間社的公務員，這樣可以選理事嗎？那監事呢？');
 a.match(x.summary,/可以依法當選監事，不能當選理事/);
});
test('explicitly no administrative supervision does not authorize every office',()=>{
 const x=r('我在縣政府上班，也有入這個合作社，但我不是管或監督這一間社的，不是問公務員能不能入社。我可以選理事嗎？');
 a.match(x.summary,/若不是負責監督這一家合作社.*仍需核對其他資格/);
});
test('supervisor eligibility does not override same-level trade restriction',()=>{
 const x=r('我是一般合作社社員，在縣府承辦這間社的監督工作。假設我可以選監事，那我現在也是做同種業務同級另一家合作社的理事，可以同時掛著嗎？');
 a.match(x.summary,/可以依法當選監事，不能當選理事.*兼任限制/);
});
test('same-office facts not borrowed across candidates or cooperative types',()=>{
 a.equal(r('普通合作社，甲是公務員，乙負責監督該社，可當監事嗎？'),null);
 a.equal(r('信用合作社，我是公務員，可以當理事嗎？'),null);
});
