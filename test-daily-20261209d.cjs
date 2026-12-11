'use strict';
const assert=require('assert');
const {route}=require('./association-audit-borrowing.js');
// 沒寫是誰拒絕，也要讓給 round-fixes「監事查帳被拒絕」
for(const q of ['監事查帳被拒絕怎麼辦','監事要查帳被拒怎麼辦','監事查帳遭拒怎麼處理'])
  assert.strictEqual(route(q),null,q);
assert.ok(route('監事可以查帳嗎，要怎麼查'),'一般查帳仍由監事會查核回答');
assert.match(route('監事查帳遭拒，可以請縣府查帳嗎').title,/向縣府反映/);
console.log('ok test-daily-20261209d');
