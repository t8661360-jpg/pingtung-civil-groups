'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),{associationDirectorSeats:r}=require('./board-vacancy-seats.js');
const q=Object.fromEntries([["straight", "一般協會的理事會共有九名在任理事，有四名理事親自到場，另外一名給了委託書，請問成會嗎？"], ["oral", "我們一般協會理事會在任有九個，現場來四個，有一個沒來叫別人拿委託書，這樣已經能開會了嗎？"], ["reverse", "只到4個本人，有人拿一張委託書。不是會員大會，是一般協會理事會，理事9席都在任，能作有效決議嗎？"], ["change", "更正，實際是5人本人到場，仍然是9席，這一案只同意2票，3票棄權，是普通是非議案，可不可以決議？"], ["mix", "一般協會的非緊急理事會12月22日召開，照章程只用書面，12月16日才首次通知且同日收件，九名在任、四名本人到再加一張委託書。請分別判斷通知和成會。"], ["missing", "一般協會理事會只有4位理事本人到、1張委託書，不知道總共有幾位在任，先告訴我4人怎麼算，能確定有成會嗎？"]]);
for(const id of ['straight','oral','reverse','mix'])test(id+'：九席四本人不足，另持委託不補足',()=>{
 const x=r(q[id]);a.match(x.summary,/應出席 9 位.*至少 5 位.*本次 4 位.*未達成會/);
 if(id==='mix')a.match(JSON.stringify(x.steps),/通知另行核對/);
});
test('更正為五位已成會、兩票未達三票',()=>{
 const x=r(q.reverse);a.match(r(q.change,x.boardSeatContext).summary,/本次 5 位.*已達成會.*至少要 3 票.*2 票未達/);
});
test('不猜分母，不從合計或別的會議擷取',()=>{
 for(const t of [q.missing,'一般協會理事會有9席在任、到場一共5位含一張委託，能成會嗎？','一般協會會員大會有9席在任、4位本人到場，能成會嗎？']){
  a.doesNotMatch(r(t)?.title??'',/本人出席與同意票/);
 }
});
