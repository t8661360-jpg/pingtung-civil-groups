'use strict';
// 每日巡檢 2026-12-08：公會理監事兼本會總幹事要直接答「不可以」，並依公會種類引法條
const assert=require('assert');
const r=require('./round-fixes.js');
const get=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const T=/不能兼任自己公會的總幹事/;
for(const q of ['公會理事長可以兼總幹事嗎','公會理事長兼總幹事','公會理事可以兼任秘書嗎','公會總幹事可以兼任理事嗎','公會理事長兼總幹事可以領薪水嗎']){
 const a=get(q);assert.match(a?.title||'',T,q);assert.match(a.summary,/^不可以/,q);
}
let a=get('工業同業公會理事長可以兼任總幹事嗎');assert.match(a.summary,/工業團體法施行細則第25條/);assert.doesNotMatch(a.summary,/商業/);
a=get('醫師公會理事長可以兼總幹事嗎');assert.match(a.summary,/準用/);assert.doesNotMatch(a.summary,/商業|工業同業/);
assert.doesNotMatch(get('公會理事可以兼其他公會的總幹事嗎')?.title||'',T);
assert.match(get('協會理事長兼總幹事可以領薪水嗎')?.title||'',/協會理事、監事不能兼任/);
console.log('ok test-daily-20261208i');
