'use strict';
const assert=require('assert');
const r=require('./round-fixes.js');
const get=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{})||{title:'',summary:''};
for(const q of ['合作社清算要做什麼','合作社清算人要做什麼','合作社清算程序','合作社清算人的職務'])
  assert.match(get(q).title,/合作社清算人要做的事/,q);
for(const q of ['協會清算要做什麼','合作社清算人是誰','合作社清算剩餘財產怎麼分','合作社清算報表要怎麼做','合作社清算完成後要做什麼報告','合作社要解散怎麼辦'])
  assert.doesNotMatch(get(q).title,/合作社清算人要做的事/,q);
for(const q of ['會員大會可以書面表決嗎，那選舉呢','我們協會的會員大會可不可以書面表決，那改選呢'])
  assert.match(get(q).title,/書面表決分兩種/,q);
for(const q of ['會員大會可以書面表決嗎','理監事選舉可以書面投票嗎','合作社社員大會可以書面表決嗎，那選舉呢','理事會可以書面表決嗎，那選舉呢'])
  assert.doesNotMatch(get(q).title,/書面表決分兩種/,q);
console.log('ok test-daily-20261209c');
