'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),{corporateVotePriority:r}=require('./association-resolution-conflict');
const qs=[
 '我們協會已辦法院法人登記，會員大會中其中一位會員的公司要接本會付費的活動；這案可能害會裡多花錢。他本人能投、能代表他人投、要不要記錄迴避、原本所有出席人數照算表決嗎、若沒法證明有損害之虞要怎麼做？',
 '有法院法人登記的協會會員大會，會員自己開的公司想接這次的活動，這樣本會可能多花不少錢，他可以自己投或代投嗎？',
 '更正，不是理事會，是已經有法院法人登記的協會會員大會。某個會員的公司想接協會這次的活動，比外面貴很多，他要不要迴避？'
];
for(const q of qs)test(q,()=>{a.match(r(q).summary,/不能自己投，也不能代理其他會員投/);});
test('出席與有效表決分開，條件未知不硬判',()=>{
 const x=r(qs[0]);a.match(JSON.stringify(x.steps),/有效表決.*到場紀錄.*無法直接認定/s);
 a.match(JSON.stringify(x.steps),/如果目前沒有足夠事實判斷損害之虞/);
 a.match(r('有法院法人登記的協會會員大會，會員自己的公司要接本會付費的活動，還不確定這交易會不會多花錢，他可以代投嗎？').summary,/須同時有自身利害/);
});
test('不把理事會與僅立案協會當社團法人總會',()=>{
 a.equal(r('不是會員大會，是有法院法人登記協會的理事會；會員的公司要接本會付費的活動。這案可能害會裡多花錢，他能代投嗎？'),null);
 a.equal(r('僅縣府立案一般協會會員大會；會員的公司要接本會付費的活動，會裡可能受損，他能代投嗎？'),null);
});
