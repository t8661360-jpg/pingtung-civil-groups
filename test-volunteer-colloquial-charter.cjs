'use strict';
const assert=require('node:assert/strict');
const r=require('./volunteer-plan-and-team-lead');
for(const q of ['更正，我剛才不是問出納，只想知道章程跟新的服務計畫不一樣，能不能先用志工再補件？','協會要用志工，新的服務計畫和章程目的對不上，能先用再補嗎？']){
 const a=r(q);assert.match(a.summary,/運用志工前.*備案/);assert.doesNotMatch(a.summary,/免事前/);assert.notEqual(a.steps.find(([k])=>k.includes('事後備查')),undefined);
}
let a=r('我們協會不確定志工服務計畫和章程是不是一樣，要先備案嗎？');
assert.equal(a.choices.length,3);
assert.match(r(a.choices[0].question).summary,/符合免事前/);
assert.match(r(a.choices[1].question).summary,/運用志工前.*備案/);
assert.doesNotMatch(r(a.choices[2].question).summary,/符合免事前|在開始運用志工前/);
// 保留 Cloud R308 的短題分流；已相符短答依站上整合測試驗證。
assert.equal(r('協會的志工服務計畫和章程目的一樣，要事先備案嗎？'),null);
assert.match(r('公立學校自己運用志工，志願服務計畫和原本想做的不一樣，要事先備案嗎？').summary,/符合免事前/);
assert.equal(r('換一題，佳冬鄉文化類團體有幾個？'),null);
