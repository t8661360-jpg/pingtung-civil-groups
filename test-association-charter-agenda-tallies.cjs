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

test('filed-only temporary amendment and corrected count stay in the same meeting',()=>{
 const subject='一般協會沒辦法人登記，會員大會通知未列章程修正。當天臨時提出後有100名會員中的60名出席、45人同意。數字夠是否就能當作通過；該怎麼通知、怎麼寫紀錄？';
 const first=f(subject);
 assert.equal(first.charterVoteContext.status,'filed');
 assert.match(first.summary,/100 人，至少 51 人.*至少 40 票.*45 票達票數門檻/);
 assert.match(JSON.stringify(first.steps),/臨時動議可以提出.*閉會後30日內.*未通過不要當已變更/);
 const changed=f('更正：通知原本就有寫章程修改，也把提案送達了。一般協會100名有效會員、60人實到、章程修改39票。這次可以當作通過嗎？',first.charterVoteContext);
 assert.equal(changed.charterVoteContext.yes,39);
 assert.match(changed.summary,/至少 40 票同意；39 票未達/);
 const followed=f('補充更正，賛成不是40票，是39票；其他一樣，仍是沒有法院登記的協會、會員100人、出席60人。修章票達門檻嗎？',first.charterVoteContext);
 assert.deepEqual([followed.charterVoteContext.total,followed.charterVoteContext.attended,followed.charterVoteContext.yes],[100,60,39]);
 assert.doesNotMatch(followed.summary,/至少 45 票|40 票達票數門檻/);
 assert.equal(f('換個問題：普通合作社，不是一般協會。社員大會會議通知沒有寫變更章程，可以直接套人民團體一般協會的規則和票數嗎？',first.charterVoteContext),null);
});
