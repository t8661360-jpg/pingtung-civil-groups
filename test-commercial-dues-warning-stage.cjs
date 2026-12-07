'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {route}=require('./commercial-dues-warning-stage.js');
const dual='甲縣商業同業公會的公司會員已欠章程會費九個月，滿三月勸告、滿六月警告而到今天仍未繳，有擔任理事的代表。乙縣商業會的直接公司會員也滿九月，但只做過勸告沒有做警告，代表是監事。請分別判現在可否停權、如果依法停權能不能參會或繼續任理監事、以及欠費停權是否等於公司停業一年後的會籍註銷。';
test('台灣口語與明確案：沒有警告，不直接停權或解職',()=>{
 for(const q of ['屏東一個商業同業公會，甲公司沒繳章程的常年會費已九個月。公會只有第三個月勸告過，沒有警告。甲的代表也是理事，可以今天直接停權並把他解職嗎？','我們同業公會有一家店九個月沒交會費，三個月那時有勸過，可是沒警告過。它那位代表是理事，能乾脆停權叫他不用做了嗎？']){
   const a=route(q);assert.match(a?.summary,/滿9個月.+不能依第64條直接停權.+不能因此直接解除/);
 }
});
test('分開兩家公司與兩種團體，不把停權誤作停業註銷',()=>{
 const a=route(dual);assert.match(a?.summary,/甲同業公會：.+可依第64條辦理停權/);assert.match(a.summary,/乙縣商業會：.+不能依第64條直接停權/);assert.match(a.steps.flat().join(' '),/分送發證機關/);
 const b=route('只改乙：它也在滿六個月時已依法受到警告，直到滿九個月仍不繳，代表是監事，其他事實不變。縣商業會現在能停權嗎？依法停權後監事要不要解職？',a.commercialWarningStageContext);
 assert.match(b?.summary,/^乙縣商業會：.+現任理事、監事應解職/);assert.doesNotMatch(b.summary,/甲同業公會/);
});
test('不猜是否已有警告，也不把第64條套到一般協會或實際停權名冊',()=>{
 const a=route('縣商業會直接公司會員欠章程會費九個月，可以直接停權及解職嗎？沒說是否警告。');
 assert.match(a?.summary,/還要確認是否曾依法警告/);
 assert.equal(route('一般社會團體欠會費九個月，是否可照商業同業公會規定停權？'),null);
 assert.equal(route('商業同業公會已依法停權，會員大會名冊的分母要怎麼處理？'),null);
 assert.equal(route('縣商業會早就已經補繳清會費，欠九個月的停權還在嗎？'),null);
});

test('不把否定的停業當主題，且九個月沒有警告不能逕停權',()=>{
 for(const q of [
  '不是在問停業，屏東商業同業公會的店正常開著，但欠會費九個月、公會只有口頭催過，能立刻停權嗎？',
  '我們是屏東的商業同業公會，會員公司還有營業，沒歇業，九個月沒交會費，只有口頭提醒，可不可以直接停權啊？',
  '不是歇業，是屏東商業同業公會的公司會員會費九個月沒交，還沒正式警告，現在就能停權嗎？',
 ]){
  const a=route(q);assert.match(a?.summary,/滿9個月.+不能依第64條直接停權/);
  assert.deepEqual(a.refs.map(x=>x.title),['商業團體法第64條']);
 }
 assert.equal(route('屏東商業同業公會的會員真的停業九個月，且欠會費九個月，問停權及註銷各怎麼做？'),null);
 assert.equal(route('我們是一般協會，不是商業同業公會。公司會員欠會費九個月，只有口頭提醒，可停權嗎？'),null);
 const warned=route('屏東商業同業公會的公司會員欠會費九個月，只有口頭提醒，後來已依法警告，警告後仍不繳，能停權嗎？');
 assert.match(warned?.summary,/可依第64條辦理停權/);
});

test('真正的同業公會欠費問法不被較前的停業路由截走',()=>{
 const {route:business}=require('./commercial-member-business-stages.js');
 const q='不是歇業，是屏東商業同業公會的公司會員會費九個月沒交，還沒正式警告，現在就能停權嗎？';
 assert.equal(business(q),null);
 assert.match(route(q).summary,/不能依第64條直接停權/);
});

test('換題和句中頓號的否定仍是會費問題，保留實際停業反例',()=>{
 const {route:business}=require('./commercial-member-business-stages.js');
 const q='換題，屏東商業同業公會的會員公司還有營業、不是歇業。會費九個月沒交，還沒警告能不能停權？';
 assert.equal(business(q),null);assert.match(route(q)?.summary,/不能依第64條直接停權/);
 assert.equal(route('換題，屏東商業同業公會的會員公司確實停業九個月。會費九個月沒交，現要不要停權或註銷？'),null);
});
