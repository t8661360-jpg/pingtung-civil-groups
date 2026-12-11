'use strict';
const assert=require('assert');
const r=require('./round-fixes.js');
const get=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
assert.match(get('理事九人辭四人，候補兩人，要補選嗎').summary,/9－4＋2＝7人在任；名額三分之二是6人。已達三分之二/);
assert.match(get('協會理事9人辭4人候補2人要補選嗎？').summary,/9－4＋2＝7人在任/);
assert.match(get('理事9人辭6人候補1人要補選嗎').summary,/9－6＋1＝4人在任[\s\S]*未達三分之二，應補選足額/);
assert.match(get('社區發展協會理事9人辭4人候補2人').summary,/9－4＋2＝7人在任/);
assert.match(get('合作社理事九人辭四人，候補兩人，要補選嗎').summary,/9－4＋2＝7人在任[\s\S]*半數/);
assert.match(get('監事3人辭2人沒有候補要補選嗎').summary,/沒有候補可遞補[\s\S]*3－2＋0＝1人在任；名額三分之二是2人。未達三分之二，應補選足額/);
/* 後面還問別的事，不改寫 */
for(const q of ['理事9人辭4人候補2人要補選嗎，要報縣府嗎','理事9人辭4人候補2人可以開理事會嗎'])assert.strictEqual(r.normalizeQuestion(q),q);
console.log('ok test-daily-20261208n');
