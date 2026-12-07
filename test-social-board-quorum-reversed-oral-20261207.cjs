'use strict';
const {test}=require('node:test');
const a=require('node:assert/strict');
const r=require('./representative-proxy-cap').socialBoardCounts;
test('固定九席，五席本人出席與只有四席的對照',()=>{
  for(const [n,re] of [[5,/9席至少要5人，5人本人出席已達/],[4,/未達.*只有4人/]]){
    const x=r('一般協會應有理事9席，'+n+'席本人出席，有另1席書面委託，到場'+n+'人到底能不能開理事會？');
    a.match(x.summary,re);
  }
});
test('否定人數＋改成，不能把遭否定的四人當成實際',()=>{
  const x=r('不是只有四個本人到，改成五個親到；一般協會有9個理事，另一位有委託書，理事會開得成嗎？');
  a.match(x.summary,/9席至少要5人，5人本人出席已達/);
  a.equal(x.boardAttendanceContext.own,5);
});
test('先說本人出席，再補名額，亦保留紀錄子問',()=>{
  const x=r('有5位親到，協會理事會9席，另一位叫人代投，今天開得成嗎？可不可以代投？要把這事寫進紀錄嗎？');
  a.match(x.summary,/5人本人出席已達/);
  a.match(x.steps.flat().join(' '),/紀錄留存/);
});
test('不硬套同一規則給合作社或在席數不確定時假定九席',()=>{
  a.equal(r('合作社應有理事9席，5席本人出席，另1席用委託，南部可以開理事會嗎？'),null);
  a.doesNotMatch(r('一般協會理事會9席可能有空缺，5席本人出席，另1席委託，能不能開？')?.summary??'',/9席至少要5人/);
});
