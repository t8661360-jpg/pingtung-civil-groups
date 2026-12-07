'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {commercialBoardResignationVote:route}=require('./chair-candid-questions');
test('本人出席 uses actual counts and distinguishes 3 versus 4 yes votes',()=>{
 for(const [n,outcome] of [[3,'未達'],[4,'達到']]){
  const result=route(`商業同業公會的理事會有9位在任理事，5位本人出席，審議理事辭職時只有${n}票同意，能准辭嗎？`);
  assert.match(result?.summary??'',new RegExp(`出席 5 名.*至少 4 票，${n} 票${outcome}`));
 }
});
test('colloquial approval uses the number of votes, but an unreported vote remains unknown',()=>{
 const x='我們是商業同業公會，理事會9個在任，5個有親自來';
 assert.match(route(x+'，三票准辭，這樣有算過嗎？')?.summary??'',/至少 4 票，3 票未達/);
 assert.match(route(x+'，要表決理事辭職，要多少票同意？')?.summary??'',/至少須 4 票。請補這一案的同意票數/);
});
test('a different body and a chair-only resignation do not use this route',()=>{
 assert.equal(route('一般協會理事會9個在任，5個有親自來，三票准辭，這樣有算過嗎？'),null);
 assert.equal(route('商業同業公會理事長辭職，理事會9個在任，5個有親自來，三票准辭，這樣有算過嗎？'),null);
});
