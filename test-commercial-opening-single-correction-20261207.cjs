'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./local-commercial-guild-enrolment');
const plain='更正，乙在屏東有相符的商業同業公會，只新登記還沒實際開業。乙現在就要去加入嗎？';
const focus=a=>a?.questionState?.focus;
test('one fully specified company correction does not require repeated legal noun or prior case',()=>{
 const a=route(plain);
 assert.equal(focus(a),'commercial-registered-not-open');
 assert.match(a.summary,/理事會.*暫緩入會/);
 assert.doesNotMatch(a.steps.flat().join(' '),/原有業別不混算/);
 assert.ok(a.refs.some(f=>f.source.includes('D0050101&flno=9')));
});
test('plain registered but not actually trading variations share the same route',()=>{
 for(const q of ['只更正乙：屏東這一業有同業公會，公司登記完成，不過還沒開始做生意，現在一定要先加嗎？','更正，只改那家在屏東有對應公會的行號，剛領到證照，但是還沒有正式開始營業，入會現在就要辦嗎？']){
 assert.equal(focus(route(q)),'commercial-registered-not-open',q);
 }
});
test('explicit later actual opening replaces earlier state, not stored registration date',()=>{
 const a=route(plain),b=route('更正，乙這家現在確實已經實際開業，還能用尚未經營名義暫緩入會嗎？',a.localGuildContext);
 assert.match(b?.summary??'',/實際開業後一個月內/);
});
test('do not assume entity, location, guild match or treat guild membership as firm status',()=>{
 for(const q of ['更正，乙還沒開業，現在要加入嗎？','更正乙：本縣沒有相符公會，剛完成登記還沒營業，現在就加入嗎？','商業同業公會一定要加入商業會會員嗎','更正，甲乙都在屏東有商業同業公會，只登記沒營業，要加嗎？','更正乙業還沒開業，是否加入縣商業會？']){
 assert.notEqual(focus(route(q)),'commercial-registered-not-open',q);
 }
});
