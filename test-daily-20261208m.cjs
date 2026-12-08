'use strict';
const assert=require('assert');
const r=require('./round-fixes.js');
const get=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
assert.match(get('理事九人辭四人候補二人').summary,/9－4＋2＝7人在任；名額三分之二是6人/);
assert.match(get('理事9人辭4人候補2人。').summary,/9－4＋2＝7人在任/);
assert.match(get('合作社理事九人辭四人候補二人').summary,/9－4＋2＝7人在任[\s\S]*沒有低於半數/);
/* 同日第10次起：「要補選嗎」與社區發展協會也代入人數（見 test-daily-20261208n） */
console.log('ok test-daily-20261208m');
