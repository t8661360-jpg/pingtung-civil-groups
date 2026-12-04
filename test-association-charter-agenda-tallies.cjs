'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const f=require('./association-charter-counted-consent.js').explicitCharterMultiTally;
const filed='一般協會，正式會員共80人，這次年度會員大會來41人；普通議案21人贊成算過嗎？同場章程修正28票可以嗎？會議紀錄要從哪時起算、多久送主管機關？協會只在縣府立案，沒辦法院法人登記。';
const corp=filed.replace('協會只在縣府立案，沒辦法院法人登記','協會已在法院辦妥法人登記');
test('same meeting separates ordinary 21 from 28 charter and retains minutes deadline',()=>{
 const a=f(filed);assert.equal(a.charterVoteContext.yes,28);assert.equal(a.charterVoteContext.attended,41);
 assert.match(a.steps.map(x=>x.join('')).join(' '),/普通議案.*至少要21票.*須至少 28 票.*閉會後30日/);
 assert.match(a.summary,/達到|達門檻/);
});
test('registered corporation uses 31 charter votes but keeps ordinary 21 unchanged',()=>{
 const a=f(corp);assert.equal(a.charterVoteContext.status,'member');assert.equal(a.charterVoteContext.yes,28);
 assert.match(a.steps.map(x=>x.join('')).join(' '),/普通議案.*至少要21票.*須至少 31 票.*28 票未達/);
});
test('charter one vote short is different from passing ordinary agenda',()=>{
 const a=f(filed.replace('修正28票','修正27票'));assert.equal(a.charterVoteContext.yes,27);
 assert.match(a.steps.map(x=>x.join('')).join(' '),/普通議案.*21票.*達普通議案.*27 票未達/);
});
test('negated attendance is not an affirmed fact',()=>{
 const a=f('我不是說到場80，是說應到80；法院已登記的協會改章程，贊成34，實到50，夠嗎？');
 assert.equal(a.charterVoteContext.attended,50);assert.equal(a.charterVoteContext.total,80);assert.match(a.steps[0][1],/至少 38 票/);
});
test('known registration plus a record follow-up retains the charter vote and separate filing',()=>{
 const a=f('法院登記的社團法人修章，今天應到80、實到50、34贊成。有過嗎？會議紀錄從何時算報備、能不能事後在群組補贊成票？');
 assert.equal(a.charterVoteContext.status,'member');assert.match(a.steps.map(x=>x.join('')).join(' '),/閉會後30日/);
 assert.match(a.summary,/不要把會後LINE留言/);
});
test('should not assume mere visits to court succeeded, or take cooperative questions',()=>{
 assert.equal(f('一般協會打算去法院辦法人，會員大會應到80、到場50、修章34票。'),null);
 assert.equal(f(filed.replaceAll('協會','合作社')),null);
});
