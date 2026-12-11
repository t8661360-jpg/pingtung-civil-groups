const test=require('node:test'),a=require('node:assert/strict'),{routeSpoken:r}=require('./cooperative-second-failure-vote');
const b='我們是一般合作社，社員開大會連兩場都湊不滿人，想改成寄單子問大家要不要通過一般社務案，可以怎麼寄？只給八天可以嗎？';
test('spoken two failed sessions, eight days too short',()=>{const x=r(b);a.match(x.summary,/不夠/);a.match(x.steps[0][1],/全體社員.*十日/);});
test('board sends general item and election separately',()=>{const x=r('普通合作社大會連兩次人數不夠，理事會想改在紙上寫社務議題寄給全部社員，留十天讓他們寄回。這樣可不可以？另外如果其實問的是理監事改選而非一般社務案，也是同樣寄票嗎？');a.match(x.steps[0][1],/理事會/);a.match(x.steps[1][1],/十五日內.*三分之一/);});
test('incorrect organization or cancelled vs actual failure is not taken',()=>{a.equal(r(b.replace('一般合作社','信用合作社')),null);a.equal(r(b.replace('都湊不滿人','都取消')),null);const x=r('合作社社員大會普通社務案只流會一次，理事會可以依流會後通信表決的規定，書面通知所有社員給十天表決嗎？');a.match(x.summary,/不行/);});
