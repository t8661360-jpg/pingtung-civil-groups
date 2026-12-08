'use strict';
// 每日巡檢 2026-12-08：自由職業公會理監事被停止執業，不再答成強制入會或固定用語
const assert=require('assert');
const r=require('./round-fixes.js');
const get=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
for(const q of ['自由職業公會會員被停止執業，理事職務還在嗎','醫師公會理事被停業還能當理事嗎','律師公會理事被停止執業還可以繼續當理事嗎']){
 const a=get(q);assert.match(a?.title||'',/停止執業：先確認/,q);assert.match(a.summary,/第23條第1款/);
}
assert.match(get('律師沒加入公會可以執業嗎').title,/強制入會/);
assert.doesNotMatch(get('商業同業公會理事的公司停業了還能當理事嗎')?.title||'',/停止執業：先確認/);
console.log('ok test-daily-20261208h');
