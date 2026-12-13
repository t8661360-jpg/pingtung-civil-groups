'use strict';
const assert=require('node:assert/strict');
const {politicalGiving:g}=require('./association-political-giving');
for(const q of ['協會可以捐錢給支持我們的立委候選人嗎','協會可以捐給候選人嗎','社區發展協會能不能贊助鄉長候選人競選經費','協會可以用會費支持村長候選人嗎','公會可以捐政治獻金嗎']){
 const a=g(q);assert.ok(a,q);
 assert.match(a.summary,/人民團體/,q);
 assert.match(a.steps.flat().join(' '),/50萬元.*100萬元/,q);
}
assert.match(g('協會可以捐款給政黨嗎').title,/政黨/);
assert.match(g('宮廟管理委員會的協會可以捐政治獻金給候選人嗎').summary,/^不可以/);
for(const q of ['協會可以收政治獻金嗎','候選人捐錢給協會可以收嗎','議員捐款給我們協會要開收據嗎','選後剩餘政治獻金可以捐給協會嗎','協會可以提供名冊給候選人嗎','協會可以幫候選人站台嗎','協會可以捐款給別的協會嗎','村長可以兼理事長嗎','協會可以借場地給候選人辦說明會嗎','議員用自己的錢捐給協會做公益，算政治獻金嗎？','合作社可以捐錢給候選人嗎','社區發展協會跟村辦公室合辦活動，經費可以撥給村長嗎','協會的經費可以給里長辦活動嗎'])assert.equal(g(q),null,q);
console.log('association giving political donations is answered in the giving direction');
