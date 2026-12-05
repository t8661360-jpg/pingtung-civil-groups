'use strict';
const test=require('node:test'),a=require('node:assert/strict'),f=require('./association-dues-vote.js').duesAssemblyChange;
const words=[
 '一般協會會員100名，會員大會來了50個，34人贊成增加常年會費。只有半數出席，可否先按新費額收？',
 '普通協會有一百個會員，五十個人來開會，三十四個點頭想漲會費，這樣就能跟大家收新的錢嗎？',
 '不是有51位來，只50位有到。普通協會的有權會員100名，常年會費增收得到34票，能從現在開始收嗎？',
 '同一場普通協會全體100位，50位有效出席，34票支持調高常年會費。過不過、原有欠繳能加成新費率追收嗎？'
];
test('會費只來半數，書面白話與否定都不容許改價',()=>{
 for(const q of words){const r=f(q);a.match(r.summary,/100 人.*51 人.*50 人，沒有過半/);a.match(r.summary,/不能依這次結果按新費率收費/);}
 a.match(f(words[3]).steps.flat().join(' '),/舊欠費與新費率分開/);
});
test('更正達成會及修章票數仍先核備',()=>{
 const r=f('更正，原來是51人有效出席，34票同意，仍是同一個普通協會，全體100名。章程已訂固定會費，這次有正式修章議案，數字夠嗎？能否在未完成核備前按新數字收？');
 a.match(r.summary,/51 人，已達出席門檻.*34 票同意；34 票達票數門檻/);
 a.match(r.steps.flat().join(' '),/核備後才可實施/);
});
test('非一般協會會費調整不搶功能，也不能把反例的普通投票套成票數',()=>{
 a.equal(f(words[1].replace('普通協會','普通合作社')),null);
 a.equal(f(words[0].replace('一般協會','法院登記的社團法人協會')),null);
 a.equal(f('普通協會全體100名來50名，會員大會要除名，有34票同意'),null);
 a.equal(f('普通協會共有100會員，50人出席，理事長可以代付活動費嗎'),null);
});
