const t=require('node:test'), a=require('node:assert/strict'), {route}=require('./commercial-closure-oral.js');
const q='我們商業同業公會的會員公司停業已滿一年還沒復業，會費欠了兩個月。要以停業還是欠費處理、哪個會議決議、要送誰？';
t('one member: retain both lapse for closure and independently short dues',()=>{
 const x=route(q);a.match(x.summary,/理事會通過.*分送原發證機關.*欠費 2 個月.*不能先停權/);
 const y=route('更正是停業十二個月但上週已復業，會費仍兩個月沒繳。可以註銷嗎、會費要不要另算、何時才是勸告、沒這些程序可不可以先停權、應否報發證機關？',x.commercialClosureOralContext);
 a.match(y.summary,/決議前已復業.*不符合.*欠費 2 個月/);
 a.match(JSON.stringify(y.steps),/不走該條分送發證機關/);
});
t('check confirmed warning versus unknown warning and retain the meaning of reinstated business',()=>{
 const q='商業同業公會會員公司上週已復業。欠會費9個月，3個月時已書面勸告，6個月時已警告，到現在還沒繳。可以停權嗎？原本當理事有沒有影響？';
 a.match(route(q).summary,/不符合.*應依第64條停權；不是註銷會籍.*應解職/);
 const q2=q.replace('6個月時已警告','不確定是否警告');
 a.match(route(q2).summary,/仍需查是否依法勸告、警告後仍不履行/);
});
t('two organizations and generic proxy questions are outside the single company path',()=>{
 for(const q of ['商業同業公會跟縣商業會。會員公司停業已滿一年還沒復業，會費欠了兩個月。','一般協會公司會員停業滿一年，會費欠兩個月，可不可以停權？','換題，商業同業公會大會可以委託嗎？'])a.notEqual(route(q)?.commercialClosureOralContext?.singleDues,true,q);
});
t('unknown resumption does not become proof of lapse or reopening',()=>{
 const q='我們商業同業公會的會員公司停業已滿一年，不確定之前有沒有已復業，會費欠了兩個月。會籍可以直接註銷嗎？';
 const y=route(q);
 a.match(y.summary,/尚未查明仍未復業，不得先註銷.*欠費 2 個月/);
});
