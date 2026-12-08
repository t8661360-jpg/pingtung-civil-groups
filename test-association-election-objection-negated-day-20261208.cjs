'use strict';
const assert=require('node:assert/strict'),{route}=require('./association-election-result-objection');
const samples=[
'一般協會我本人出席理監事改選，結果宣布後第十六天，可否依第25條向協會提書面異議？',
'一般協會我有到場，唱完票到現在已經十六天，現在才寄那張抗議書給協會，還來得及嗎？',
'不是公告後第十五天，是第十六天。一般協會改選我本人有出席，現在送書面還能走法定異議程序嗎？',
'我有出席一般協會的改選，宣布第十六天，能不能提書面異議、可以請保存選票嗎、是不是今天就能把票銷毀？'
];
for(const t of samples.slice(0,3)) {const a=route(t);assert.equal(a.context.day,16);assert.match(a.summary,/超過/);}
assert.equal(route('更正，只改日期，結果宣布後第十四天，其他都一樣。今天可以書面向協會提出嗎？',route(samples[2]).context).context.day,14);
assert.equal(route('普通合作社選舉我有到，今天可以書面提出異議嗎？'),null);
const unknown=route('一般協會改選，結果宣布後第六天，不知道當事人有沒有出席，能否提書面異議？');assert.equal(unknown.context.day,6);assert.equal(unknown.choices.length,2);assert.equal(route(unknown.choices[0].question,unknown.context).context.day,6);
