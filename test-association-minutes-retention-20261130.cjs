'use strict';
const assert=require('node:assert/strict');const {retention,filingKind}=require('./association-minutes-filing-kind.js');
const qs=["理事會會議紀錄要保存幾年？","一般社會團體理事會的紙本會議紀錄已五年了，可以依收據的保存年限銷毀嗎？","補充不是銷毀已報備紀錄，是把會員大會簽到簿掃描後，是否可關掉舊紙本、會員仍能看嗎？","更正不是會議紀錄，只問一般協會會計憑證幾年可以銷毀？","換題，普通合作社的社員大會紀錄需要留存嗎？","我們協會收到縣府通知要補件，理事會會議紀錄怎麼補？"];
for(const a of qs.slice(0,3)){const y=retention(a);assert.match(y?.summary||'',/沒有明定這類會議紀錄要保存幾年/,a);assert.match(JSON.stringify(y),/不.*銷毀/);assert.match(JSON.stringify(y),/查閱不是把整份具名簽到簿/);}
for(const a of [...qs.slice(3),'商業同業公會理事會會議紀錄保存多久？','監事會財務查核底稿保存年限？'])assert.equal(retention(a),null,a);
assert(filingKind(qs[5]));console.log('PASS meeting records retention distinct from vouchers and filing');
