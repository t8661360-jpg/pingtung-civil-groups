const {test}=require('node:test');
const assert=require('node:assert/strict');
const {socialBoardCounts:q}=require('./representative-proxy-cap');
test('same recipient cannot receive a second valid proxy, including oral and negative variants',()=>{
 for(const phrase of ['一般社會團體的會員大會，同一個會員可以拿兩位會員的書面委託嗎？','大會我本人會去，兩個會員都給我紙條請我代，這兩張都能加進來嗎？我們是普通協會。','不是理事會，是一般協會會員大會。已經有人委託我，另一位會員也想寫一張給我，能不能一起用？']){
  assert.match(q(phrase)?.summary??'',/^不可以.*兩份不能都算/,phrase);
 }
});
test('answer both meetings and preserve one confirmed proxy on explicit correction',()=>{
 const a=q('同一天，普通協會會員大會是兩個不同的會員同時找同一位代理；另一場是監事會，沒到的監事要請別人代簽。請問兩場各能不能算，紀錄能不能先寫成到場？');
 assert.match(a.summary,/兩份不能都算.*委託書不能代簽/);
 const b=q('更正，會員大會只留一張合格書面委託，該代的人原本都不會到，本人和代理書各怎麼記？監事會的委託不變。',a.boardAttendanceContext);
 assert.match(b.summary,/那一份既已確認有效.*委託書不能代簽/);
});
test('does not impose association rules on other groups or infer missing facts',()=>{
 for(const phrase of ['另問，我們普通合作社社員大會兩位社員委託給同一個人','同一天，普通協會會員大會兩份書面委託由兩個不同的代理人各拿一份，能計出席嗎？','一般協會有一張委託書，不確定是會員大會還是理事會，能算嗎？','商業同業公會會員代表大會，同一人拿兩份書面委託可以嗎？']){
  assert.notEqual(q(phrase)?.questionState.focus,'social-proxy-two-for-one',phrase);
 }
});
