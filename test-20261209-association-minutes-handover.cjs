'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {dualFiling:r}=require('./association-records-and-term.js');
const original='一般協會在12月9日實際開完改選會員大會，12月16日開首次理事會但新任理事長12月18日才就任。大會紀錄哪一天起算送？職務交接從哪一天算？';
test('改選閉會與就任分開',()=>{const x=r(original);assert.match(x.summary,/12月9日.*30日.*12月18日.*15日/);assert.doesNotMatch(x.summary,/12月16日/);assert.match(JSON.stringify(x.steps),/新任監事會召集人.*新任監事互推/);});
test('口語與否定仍保留兩個日期',()=>{for(const q of ['我們協會大會9號散會，16號選出新理事長，18號才真的接手。我是問前面紀錄多久交，舊理事長手上的章和帳要幾天交接，這兩件事是不是同時算？','12月9日不是就任是大會散會，12月18日才就任。請問一般協會大會紀錄多久報、職務交接多久辦好，監交人是誰？'])assert.match(r(q).summary,/(?:12月9日|9號).*30日.*(?:12月18日|18號).*15日/);});
test('更正只改就任；未就任沒有交接起算；換題不沿用',()=>{const p=r(original).associationDisclosureRecordContext;assert.match(r('更正，只改新任理事長12月20日才就任，實際閉會仍12月9日。兩個日期各算什麼、各多久？',p).summary,/12月9日.*30日.*12月20日.*15日/);assert.match(r('我們一般協會會員大會12月9日已閉會，新理事長還沒正式就任。大會紀錄怎麼送？可以先決定哪天章戳移交完成嗎？').summary,/12月9日.*15日尚未起算/);assert.equal(r('換題，普通合作社新理事主席何時就任？',p),null);});
