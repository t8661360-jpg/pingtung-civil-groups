'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {commercialBoardResignationVote:route}=require('./chair-candid-questions');
test('ordinary director not chair, valid attendance but three votes insufficient',()=>{
 for(const q of [
 '商業同業公會理事想辭，董事不是啦，是理事；九個人有五個到，三個說好，可以開始讓候補上來了嗎？',
 '不是理事長辭職，是屏東商業同業公會的一位理事自請辭，9位理事、5位到場、3人贊同，門檻有沒有到？',
 '商業同業公會現任10名理事，6人出席、3票同意某位理事辭職。會有開成嗎、准辭有過嗎、可請候補現在就接嗎？'
 ])assert.match(route(q)?.summary??'',/至少 4 票，3 票未達/,q);
});
test('a board absence cannot be treated as an assembly proxy',()=>{
 const a=route('同一個商業同業公會，9位理事5出席3同意一位理事辭職，這樣過沒過、候補現在能上任、那位沒來的理事能請人代理嗎？');
 assert.match(a.summary,/出席 5 名.*至少 4 票，3 票未達/);
 assert.match(a.steps.flat().join(' '),/不得請人代理理事會/);
});
test('corrected four affirmative votes meet the threshold, subject to process',()=>{
 const a=route('更正，其他都不變，商業同業公會一位理事辭職、9名理事5人出席，同意票是4票。這次符合表決門檻嗎？');
 assert.match(a.summary,/至少 4 票，4 票達到/);
});
test('do not treat ambiguous attendance, chair resignation or mixed groups as director tally',()=>{
 for(const q of ['商業同業公會是理事長辭職，9位理事5出席3同意。','一般協會和商業同業公會兩個團體各有一位理事辭職，怎麼辦？','商業同業公會與縣商業會的理事辭職規則一樣嗎？'])assert.equal(route(q),null);
 const a=route('商業同業公會一位理事辭職，現任9位理事，5人出席包含一個代理，3票同意。沒來的理事能請人代理嗎？');
 assert.match(a?.summary??'',/先排除代理再.*重算/);
});
