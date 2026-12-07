'use strict';
const {test}=require('node:test');
const a=require('node:assert/strict');
const {route}=require('./association-permit-status');
const xs=[
 '我不是說協會登記被撤銷，只有那一場改選的決議被撤銷。是不是還能辦合法的其他會務？',
 '不是核准立案被撤掉，是單一選舉決議取消。不能執行該決議之外、其他活動可不可以做？',
 '主管機關來函並非協會許可遭廢止，只有會員大會的改選決議被撤銷，其他活動要不要停？'
];
test('只撤銷一次決議時，不把否定的許可異動變成解散',()=>{
 for(const q of xs){
  const x=route(q);a.ok(x,q);
  a.match(x.summary,/其他會務若未受處分影響/);
  a.doesNotMatch(x.summary,/停止以原協會名義開新的活動/);
 }
});
test('肯定許可廢止仍應分流解散；晚一段的真實更正不因前段否定而失去',()=>{
 for(const q of ['縣政府已正式廢止協會許可並已生效，能不能以協會名義辦活動？','原通知不是協會立案被撤銷，後來主管機關廢止許可已生效，能不能再辦團體活動？']){
  a.match(route(q).summary,/停止以原協會名義開新的活動/);
 }
});
