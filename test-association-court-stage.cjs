'use strict';
const assert=require('node:assert/strict');
const r=require('./association-filing-two-checks').existingAssociationCourt;
assert.match(r('更正，不是還在籌組，是縣府已完成立案，我只問要不要重開一次成立大會才能去法院登記。').summary,/已完成立案.*不必.*成立大會/);
const a=r('一般協會立案證書拿到了，章程沒改，第一次辦法院登記可以用原來成立大會紀錄嗎？');
assert.match(JSON.stringify(a.steps),/全體現任理事/);
assert.match(JSON.stringify(a.steps),/30 日內把登記證書影本送原主管機關/);
assert.match(r('只拿到縣府同意籌組的函，還沒有成立大會，可以到法院法人登記嗎？').summary,/不能只拿籌組許可/);
assert.equal(r('已立案的普通合作社成立大會可否登記法院？'),null);
assert.equal(r('協會已經完成法院法人登記，改地址要再開成立大會嗎？'),null);
assert.equal(r('佳冬鄉有幾個文化類團體？'),null);

assert.match(r('協會已立案，章程規定要另外決議，辦法院法人登記可只用原成立大會紀錄嗎？').summary,/已說章程要求另作決議/);
