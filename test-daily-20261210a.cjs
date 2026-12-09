'use strict';
const assert=require('assert');
const r=require('./round-fixes.js');
const ask=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
// 里長兼協會理事長、經費混用：不必講「辦公處」也要答不可混用（社會團體財務處理辦法§16、§17、§20）
for(const q of ['里長同時是協會理事長，經費混在一起用','里長兼協會理事長，兩邊的錢混用可以嗎']){
  const a=ask(q);
  assert.match((a&&a.title)||'',/不能和村（里）辦公處的經費混在一起用/,q);
}
// 不誤觸：沒有混用、不是里長、是公會
for(const q of ['里長可以兼協會理事長嗎','理事長把協會經費混在一起用','里長兼公會理事長，經費混在一起用']){
  const a=ask(q);
  assert.doesNotMatch((a&&a.title)||'',/不能和村（里）辦公處的經費混在一起用/,q);
}
console.log('ok test-daily-20261210a');
