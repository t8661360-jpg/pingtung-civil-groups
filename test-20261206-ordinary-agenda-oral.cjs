const test=require('node:test'),assert=require('node:assert/strict');
const {ordinaryAgenda:route}=require('./association-charter-tally-order');
const q='我們就縣府立案啦，會員大會八十個會員，有五十個人正式到場，二十六人說好，按一般過半數算，普通活動有過嗎？';
test('spoken numerals and explicit denial of amendment keep the ordinary threshold',()=>{
 for(const line of [q,'不是要改章程，只是一般協會的普通大會提案。26票同意，50個有效到，全體80人，單純用過半數算到底有沒有過？']){
  const a=route(line);assert.match(a.summary,/80 人.*41 人.*50 人.*26 票達標/);
 }
});
test('shared same-meeting 26-vote count is not split or truncated, and correction to 25 fails ordinary motion',()=>{
 const a=route('同一場一般協會會員大會，80位中50位有效出席。一般議案及章程修正各26票，兩項各過不過？沒有在法院登記，只由縣府立案。');
 assert.match(a.summary,/26 票達標.*至少 34 票.*26 票未通過/);
 const b=route('更正，只改第一個普通活動議案的票數，變成25人同意、出席還是50。不要重問團體身分。',a.ordinaryAgendaContext);
 assert.match(b.summary,/50 人.*至少 26 票.*25 票不夠/);
});
test('unrelated board, commercial guild or standalone asset decisions do not use this module',()=>{
 for(const t of ['一般協會理事會全體80人、50人有效出席、26票同意普通議案','商業同業公會會員大會全體80人、50人有效出席、26票同意一般案','一般協會會員大會80人、實到50人、26票同意處分會產'])assert.equal(route(t),null);
});
