'use strict';
const assert=require('node:assert/strict');
const {colloquialAnnualMinutes: ask}=require('./association-ordinary-annual-accounts');
const a=ask('協會的大會散了，但那筆去年的帳沒點頭、主席今天還沒簽紀錄。紀錄何時報、要先寫沒過嗎？');
assert.match(a.summary,/實際閉會後 30 日/);
assert.match(ask('更正，大會昨天其實只是休會，三十天還沒開始算嗎？',a.annualAccountsContext).summary,/不開始算/);
assert.equal(ask('更正，換題，我們普通合作社還未閉會，三十天起算嗎？',a.annualAccountsContext),null);
assert.equal(ask('更正，另一次大會還沒閉會，三十天起算嗎？',a.annualAccountsContext),null);
