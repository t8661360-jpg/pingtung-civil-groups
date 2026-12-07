'use strict';
const assert=require('assert');
const fs=require('fs');
const annual=require('./association-ordinary-annual-accounts.js');
const {route:guild}=require('./guild-grant-and-budget.js');
for(const q of ['協會去年沒開會，今年補開大會要一次補兩年的決算嗎','去年沒召開大會，今年要補開，兩年度決算要怎麼辦'])
  assert.strictEqual(annual(q),null,q);
assert.ok(annual('協會決算大會沒開成要怎麼報'));
const row=JSON.parse(fs.readFileSync('data/knowledge.json','utf8')).rows.find(r=>r.title==='什麼是公益勸募？');
assert.ok(!row.text.includes('對特定個人的救助'));
assert.ok(row.text.includes('為特定個人的急難募款算不算勸募，條例沒有明文'));
for(const q of ['社區發展協會想要申請公會的補助可以嗎','協會可以向商業公會申請補助嗎'])
  assert.strictEqual(guild(q),null,q);
assert.ok(guild('商業公會申請縣府補助一定要附會員大會紀錄？大會還沒開怎麼辦？'));
console.log('ok test-daily-20261208b');
