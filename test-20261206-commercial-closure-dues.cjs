const test=require('node:test'), assert=require('node:assert/strict');
const {route}=require('./commercial-closure-oral');
const both=[/理事會通過/,/主管機關備查/,/原發證機關/];
test('plain wording and negation keep the same statutory procedure',()=>{
 for(const q of [
  '我們是商業同業公會，有間會員公司店先收起來整整一年了，問過了還沒開回來。可以把它從會員名冊劃掉嗎？要先給誰同意？',
  '我們是商業同業公會。不是會員公司永久廢業，是暫時停業已經滿一年，確定還沒恢復營業。公司會員會自動被除名嗎？',
  '我們是縣商業會，有個直接會員是公司，暫時關店整整一年還沒重新開門，會籍可以直接劃掉嗎？'
 ])for(const k of both)assert.match(route(q).summary,k);
});
test('known warning is distinct from revocation and does not swallow the other company',()=>{
 const q='本公會是商業同業公會：甲會員公司停業滿一年，查明一直沒復業，能不能直接刪名？乙會員公司繼續營業但欠會費滿九個月，已先勸告、再警告，至今沒繳，兩家都是直接取消會籍嗎？';
 const a=route(q);
 assert.equal(a.steps.length,2); both.forEach(k=>assert.match(a.steps[0][1],k));
 for(const k of [/應停權，不是取消會籍/,/不得參加各種會議/,/理事、監事應解職/]) assert.match(a.steps[1][1],k);
 const b=route('甲商業同業公會的公司會員確認停業滿一年還沒復業，要誰通過再刪名？乙縣商業會的公司直接會員欠會費滿九個月，已勸告又警告仍沒繳，是停權還是除名？');
 assert.match(b.steps[1][0],/縣商業會/);
});
test('one case can be updated without changing the other',()=>{
 const a=route('A縣商業會的甲公司是直接會員，正常營業但欠費滿九個月，目前從未勸告警告，能直接停權、能除名嗎？B商業同業公會的乙公司停業滿一年且查證未復業，能否先刪名、要誰表決、要分別報主管機關及哪個機關？');
 const b=route('更正，只有B公會的乙公司在停業第八個月已復業；A縣商業會的甲公司還是欠費滿九個月且從未勸告警告。請分別說兩家的會籍及下一步。',a.commercialClosureOralContext);
 assert.match(b.steps[0][1],/第八個月已復業，不能/); assert.match(b.steps[1][1],/不能直接算已停權/);
});
test('unknown resumption or missing warning does not become consent or automatic exclusion',()=>{
 const a=route('我是商業同業公會的承辦：一家會員公司停業超過一年，不知道有沒有復業；另一家正常營業但已欠會費九個月，還沒發過勸告或警告，現在兩家可直接除名嗎？');
 assert.match(a.steps[0][1],/不得先註銷/); assert.match(a.steps[1][1],/不能直接算已停權或刪名/);
 assert.match(route('我們是商業同業公會，會員公司原本暫停營業，查明已經在第八個月恢復營業。還能因為這次停業取消它的會員資格嗎？').summary,/第八個月已復業，不能/);
});
test('ambiguous shorthand asks for type; regular societies and extra questions are not hijacked',()=>{
 assert.match(route('我是同業公會承辦，甲公司停業滿一年且查證還沒復業。可不可以直接除名、要誰通過、要通知哪兩種機關？').summary,/商業同業公會，還是工業/);
 for(const q of ['一般協會會員欠費能不能除名？','商業同業公會員工停業滿一年，不知道這次會員大會通知期限？','縣商業會會員公司暫停營業，會員代表可以推兩位嗎？'])assert.equal(route(q),null);
});
