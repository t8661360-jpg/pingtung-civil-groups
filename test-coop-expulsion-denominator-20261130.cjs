'use strict';
const {answer,numericPriority,correctedCount,counts}=require('./cooperative-expulsion-sequence.js');
const assert=require('node:assert/strict');
const original="換題是普通合作社，社員欠股金、社務會想除名、十二位理監事到八人有六票、要書面通知且是否可馬上投票、還能不能退股？";
for(const q of [original,'一般合作社社務會共有12位理監事，實到8位，其中6人贊成社員除名，有到門檻嗎？','普通合作社社員除名有六票同意，八位理監事實到，社務會共有十二位理監事。','普通合作社社務會全體12人，實到8人，6票同意；另有一票是技術員投的，可以除名嗎？']){const a=numericPriority(q);assert.deepEqual(a?.coopExpulsionNumbers,{attendance:8,ayes:6,total:12},q);assert.match(a.summary,/6票達同意票門檻/,q);}
const included='普通合作社社務會全體12人，實到8人，6票同意，其中有一票是技術員投的，可以除名嗎？';const a=numericPriority(included);assert.deepEqual(a?.coopExpulsionNumbers,{attendance:8,ayes:5,total:12});assert.match(a.summary,/5票不足/);
const c=correctedCount({original,data:{attendance:8,ayes:6,total:12}},'更正，先不算有利害關係者，其他應出席12、到場只有7，6票贊成，那有過嗎？');assert.match(c?.summary||'',/未達成會/);
assert.equal(counts('社務會共有12位理監事').attendance,null);
assert.match(answer('普通合作社社務會有12位理監事出席，6票同意除名').summary,/6票不足/);
assert.equal(numericPriority('一般協會12人到8人6票同意除名'),null);
assert.equal(numericPriority('信用合作社社務會12人到8人6票同意除名'),null);
console.log('PASS cooperative expulsion distinct roster, attendees and valid vote bases');
