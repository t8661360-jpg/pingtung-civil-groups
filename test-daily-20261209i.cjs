'use strict';
const assert=require('assert');
const r=require('./round-fixes.js');
const n=q=>r.normalizeQuestion(q);
// 社區發展協會「要不要開銀行帳戶」同一般協會（社會團體財務處理辦法§16）
for(const q of ['社區發展協會要開銀行帳戶嗎','社區發展協會需要開帳戶嗎','社區發展協會一定要開銀行帳戶嗎'])
  assert.match(n(q),/協會一定要開銀行帳戶嗎/,q);
// 不誤觸
for(const q of ['社區發展協會理事長可以決定開銀行帳戶嗎','社區發展協會怎麼開銀行帳戶','社區發展協會要開會嗎'])
  assert.doesNotMatch(n(q),/^協會一定要開銀行帳戶嗎$/,q);
console.log('ok test-daily-20261209i');
