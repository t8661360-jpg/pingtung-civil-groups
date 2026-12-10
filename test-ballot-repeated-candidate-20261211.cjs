'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {route}=require('./election-ballot-sequence');
const oral='我們協會改選理事，一張能勾三個。我同一個名字手滑寫了兩格，其他都空的，這個人會多兩票嗎？';
test('association: colloquial two boxes and reordered negation count one',()=>{
 for (const q of [oral,'不是兩張選票，也不是不同人，是一般協會選理事的同一張票把同一人寫兩遍，沒超過可寫的3格，怎麼算？']){
  const a=route(q);
  assert.match(a.summary,/只計一票/);
  assert.ok(a.refs.some(x=>x.source.endsWith('flno=11')));
  assert.doesNotMatch(a.summary,/有兩種資格/);
 }
});
test('association: distinct ballots retain both dispositions',()=>{
 const a=route('一般協會選理事，可連記3人。一張同一人寫兩遍，另一張完全空白；前一張給他幾票，後一張能算有效票嗎？');
 assert.match(a.summary,/只計一票.*完全空白的票無效/);
});
test('association: four different people replaces disclaimed repeated name',()=>{
 const a=route('不是寫同一人兩次了，我更正：一般協會理事選票最多連記3人，那張票是寫了4位不同的人，這張有效嗎？');
 assert.match(a.summary,/上限是3人.*整張無效/);
 assert.ok(!a.steps.some(x=>x[0].includes('重複填寫')));
});
test('named voter qualifications, new question and unknown organization stay isolated',()=>{
 const a=route(oral);
 assert.equal(route('我們協會同一個名字在名冊兩列，有兩種投票資格嗎？'),null);
 assert.equal(route('換題：一般協會會員大會幾天前通知？',a.ballotSequenceContext),null);
 const unknown=route('這次改選選票有人在同張寫了兩次，算幾票？');
 assert.equal(unknown.choices.length,2);
 assert.equal(route('商業同業公會改選理事，選票同一人寫了兩遍怎麼算？'),null);
});
