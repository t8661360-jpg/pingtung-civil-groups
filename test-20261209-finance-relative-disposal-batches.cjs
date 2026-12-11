const test=require('node:test'),a=require('node:assert/strict'),r=require('./association-finance-record-retention').strictDisposal;
const q=[["a", "一般協會財務的舊發票，年度決算做完才九年十一個月，能丟掉嗎？"], ["b", "這不是問發票哪天開啦，是我們普通協會那一年的決算做完還差一個月才十年。舊的紙本發票可不可以碎掉？"], ["c", "可不可以碎掉？我們一般協會這疊會計憑證，年底不重要，記得年度決算程序都結束快十年了但還差一個月。"], ["m", "普通協會兩年的舊帳，一批年度決算程序已滿十年，但還是補助查核未結；另一批沒有未結事項，可惜只有九年十一個月。監事會說都已點驗，兩批可不可以丟？"], ["f", "更正只改第二批：今天實際滿十年了、已經監事會點驗、不屬永久保存，其他不變。第一批還不能丟嗎？"], ["x", "換題，帳冊還沒到十年，但只是今年帳和舊會計交接，需要把它銷毀才可以交接嗎？"]];
test('relative retention statements come from completed accounts rather than invoice dates',()=>{
 for(const [,q1] of q.slice(0,3))a.match(r(q1)?.summary??'',/不可以.*還沒滿十年/);
 a.equal(r('一般協會只問會計發票要怎麼開，不是問銷毀。'),null);
 a.equal(r('一般合作社年度決算做完才九年十一個月，舊發票想碎掉？'),null);
});
test('only update stated batch, preserve pending audit and separate handover',()=>{
 const v=r(q[3][1]);a.match(v?.summary??'',/兩批先都不要銷毀/);
 const c=r(q[4][1],v.financialDisposalContext);
 a.match(c?.summary??'',/第一批.*仍未結.*第二批.*已滿十年.*點驗.*才可以/);
 a.match(r(q[5][1],c.financialDisposalContext)?.summary??'',/不需要先銷毀才交接/);
});
test('do not assume completed inspection or association on a new topic',()=>{
 const v=r(q[3][1]);
 const z=r('更正只改第二批：今天實際滿十年了，但監事會還沒點驗、不屬永久保存，其他不變。第一批還不能丟嗎？',v.financialDisposalContext);
 a.doesNotMatch(z?.summary??'',/才可以依法銷毀/);
 a.equal(r(q[5][1],v.financialDisposalContext)?.refs?.length,0);
});
