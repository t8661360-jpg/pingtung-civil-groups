'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {route}=require('./association-mobile-fee-reconciliation.js');
const all=r=>[r?.title,r?.summary,...(r?.steps||[]).flat()].join(' ');
const arithmetic=/收據.*1,200 元.*手續費 20 元.*1,180 元.*對帳數字/;
for(const [id,q] of [
 ['正式','一般協會會員實付會費1200元，協會另負擔手續費20元，銀行只收到1180元，收據開多少、會費和手續費怎麼記？'],
 ['臺灣口語','一般協會這筆是會員付了一千二百塊會費，我們自己出二十塊手續費，銀行只進來一千一百八十塊，收據開多少？'],
 ['並非淨額及換序','一般協會銀行實入1180元。手續費20元由協會負擔，付款人確實繳了1200元會費，不是要用銀行淨額當收據，帳務怎麼列？']
])test(id,()=>{const r=route(q);assert.match(all(r),arithmetic);assert.match(all(r),/不得收支坐抵/);assert.match(all(r),/不能.*推定/);});
test('更正零費、保留實收',()=>{const r=route('一般協會會員實繳1200元會費，更正：沒有扣費，銀行入帳1200元，收據和平台費各是多少？');assert.match(all(r),/沒有平台費/);assert.doesNotMatch(all(r),/20 元|1,180 元/);});
test('缺實付時不猜',()=>{const r=route('一般協會只知道平台撥入帳戶1180元，會員實付不明，手續費誰出也不明，會費收據要開多少？');assert.match(all(r),/不夠確定收據金額/);assert.doesNotMatch(all(r),/收據按.*1,180/);});
test('平台另外向會員收費不計協會支出',()=>{const r=route('一般協會會員實繳1200元會費，平台另外向會員收手續費20元，協會帳戶入帳1200元，收據開多少？');assert.match(all(r),/20 元不是協會自己的平台費支出/);});
test('銀行數字不符不以差額補猜',()=>{const r=route('一般協會會員實付會費1200元，協會負擔手續費20元，銀行只收到1170元，收據怎麼記？');assert.match(all(r),/1,170 元，和提供的收款、費用不相符/);});
test('其他公會走它自己的路由',()=>assert.equal(route('商業同業公會會員實付會費1200元，公會負擔手續費20元，銀行實入1180元，收據開多少？'),null));
