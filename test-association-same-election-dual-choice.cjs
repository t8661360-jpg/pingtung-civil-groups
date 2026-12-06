'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {associationSameElectionDualChoice:f}=require('./officer-eligibility-and-elections.js');
const onSite='我們協會改選同一個人兩邊都上，理事十九票、監事十八票。他人在現場，也當場說想做監事。是看哪邊票多，還是聽他現場選的一邊？';
test('現場選較低票職位優先，不套缺席時票數',()=>{
 for(const q of [onSite,'不是兩個候選人同票，也不是一席只是候補。一般協會同一位會員當上正式監事和正式理事，雖然理事票多，他在現場明確選監事，這樣留哪個？']){
  assert.match(f(q)?.summary,/保留監事/);assert.doesNotMatch(f(q).summary,/抽籤/);
 }
});
test('只更正缺席後依法按得票或同票抽籤，另一位正式優先',()=>{
 const a=f('一般協會選務，甲同一個人正式理事19票、正式監事18票且人在場選監事；乙是另一個人，正式當選理事、只當選候補監事。甲能保留哪職，乙哪個身分為準，別把候補說成他兩邊都能當。');
 assert.match(a?.summary,/甲.+保留監事/);assert.match(a.summary,/乙.+以正式理事為準/);
 const b=f('只更正前題甲：他其實不在場，沒有在現場擇定，還是正式理事19、正式監事18票；乙不變。甲現在以哪個職位為當選？',a.sameElectionDualContext);
 assert.match(b?.summary,/理事19票、監事18票，保留理事/);assert.doesNotMatch(b.summary,/乙/);
 const c=f('只更正：同一人不在場，正式理事19票、正式監事19票。可以直接保留理事嗎？',a.sameElectionDualContext);
 assert.match(c?.summary,/同為19票，依法要抽籤/);
});
test('不接手另外候選人名次、合作社或否定的選擇',()=>{
 assert.equal(f('一般協會理事最後一席，兩個候選人同票，誰抽籤？'),null);
 assert.equal(f(onSite.replace('協會','合作社')),null);
 assert.equal(f('一般協會同一人正式當選理事也正式監事，他在場但不願選監事。'),null);
});
