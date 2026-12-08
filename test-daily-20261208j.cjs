'use strict';
// 每日巡檢 2026-12-08：公會理監事兼（社區）協會理事長，沒寫公會種類也直接回答
const assert=require('assert');
const r=require('./round-fixes.js');
const get=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const T=/本站查到的法規沒有禁止，兩邊的章程要先核對/;
for(const q of ['公會理事長可以兼協會理事長嗎','公會理事長可以兼社區發展協會理事長嗎','協會理事長可以兼公會理事長嗎','商業同業公會理事長可以兼社區發展協會理事長嗎']){
 assert.match(get(q)?.title||'',T,q);
}
for(const q of ['公會理事會跟協會理事會可以同時開嗎','公會理事長可以兼協會總幹事嗎','公會理事長兼協會理事長要報縣府嗎','公會理事長可以兼工會理事長嗎','公會理事長兼協會理事長可以領兩份薪水嗎']){
 assert.doesNotMatch(get(q)?.title||'',T,q);
}
assert.doesNotMatch(get('公會理事長可以兼協會理事長嗎').summary,/社區/);
console.log('ok test-daily-20261208j');
