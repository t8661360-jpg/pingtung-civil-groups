'use strict';
const assert=require('node:assert/strict');
const {route}=require('./association-roster-election-exceptions');
const formal=route('協會五分之一會員已書面連署要求開臨時大會，來不及另開理事會審名冊，可以用上次的名冊嗎？');
assert.match(formal.steps[0][1],/五分之一以上書面連署.*最近一次經理事會審定.*雙掛號.*30日/);
assert.match(formal.steps[1][1],/多數理事確因出會.*由大會辦理審定/);
const ordinary=route('協會的定期會員大會沒有開理事會重新審會員名冊，大會還能照開嗎？');
assert.match(ordinary.steps[0][1],/15日前.*不是只要理事缺席/);
const unknown=route('協會開會員大會來不及審會員名冊，可以用舊的嗎？');
assert.equal(unknown.choices.length,2);
for(const x of unknown.choices)assert.ok(route(x.question).steps.length>=2);
const past=route('社團法人協會年度會員大會已經開完，沒有審名冊，決議是否無效？');
assert.match(past.steps[2][1],/第58條.*3個月.*當場表示異議/);
const postal=route('協會章程有規定郵寄投票，會員大會用視訊開，理監事可以直接在線上選嗎？如果另外郵寄選票呢？');
assert.match(postal.summary,/不能直接在視訊上遠端選理監事/);
assert.match(postal.steps[1][1],/45日前.*30日前.*紙本.*備查/);
const recall=route('協會會員大會可不可以用視訊投票罷免監事，也能郵寄選票嗎？');
assert.match(recall.steps[1][1],/不授權以郵寄或視訊方式罷免/);
assert.equal(route('協會改選結果要郵寄給理事嗎？'),null);
assert.equal(route('合作社社員大會視訊選理事可以郵寄嗎？'),null);
assert.equal(route('協會會員大會審定會員名冊後可以影印嗎？'),null);
const {rosterDeadlock}=require('./association-roster-election-exceptions');
const cases=[
 '一般協會有九位理事，五位已經退出協會且沒候補，理事會因此無法成會審定最新會員名冊。會員大會該依哪一次的名冊召開，並由誰審定會員資格？',
 '我們協會九個理事有五個不當會員了，候補也用完，理事會開不成、今年名單沒辦法核。到底該叫名單上哪些人來開會員大會？',
 '不是理事太忙請假，是九位裡五位已退會，沒有候補理事，新的會員名單理事會沒法開會通過。一般協會可以用上回審定的名單請會員來處理資格嗎？'
];
for(const question of cases){
 const a=rosterDeadlock(question);
 assert.equal(a.rosterDeadlockContext,'exit');
 assert.match(a.summary,/最近一次.*由大會辦理/);
 assert.equal(a.choices,undefined);
}
const missing=rosterDeadlock('一般協會幾個理事已退會，理事會無法成會審新名單，可以直接拿舊名單開會員大會嗎？');
assert.equal(missing.rosterDeadlockContext,'unknown');
assert.equal(missing.choices.length,2);
assert.match(missing.summary,/如果確實.*最近一次.*由大會/);
assert.equal(rosterDeadlock(missing.choices[0].question,missing.rosterDeadlockContext).rosterDeadlockContext,'exit');
assert.equal(rosterDeadlock(missing.choices[1].question,missing.rosterDeadlockContext).rosterDeadlockContext,'absent');
assert.equal(rosterDeadlock(missing.choices[0].question),null);
assert.equal(rosterDeadlock('更正，九位裡五位不是退會，而是這次請假而無法成會審新名冊。', 'exit').rosterDeadlockContext,'absent');
assert.equal(rosterDeadlock('一般協會九席理事四位已退會，理事會開不成、無法審新名冊。可以直接用舊名冊嗎？').rosterDeadlockContext,'absent');
const proxy=rosterDeadlock('延續，舊名單有一位不能親到，可以書面委託另外一位會員嗎？另一位沒被審定可以光拿繳費證明自行投票嗎？','exit');
assert.equal(proxy.rosterDeadlockContext,'exit');
assert.match(proxy.steps[1][1],/書面委託.*最多代理一人/);
assert.match(proxy.steps[2][1],/不能只拿繳費證明/);
assert.equal(rosterDeadlock('新問題，普通合作社理事退社後要審名冊嗎？','exit'),null);
assert.equal(rosterDeadlock('一般協會理事長一人已退會，怎麼遞補理事長？','exit'),null);
