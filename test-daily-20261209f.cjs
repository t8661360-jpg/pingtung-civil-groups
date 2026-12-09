'use strict';
const assert=require('assert');
const r=require('./round-fixes.js');
const get=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{})||{title:'',summary:''};
// 公會會員看帳、預決算期限、帳簿保管年限要依工商團體財務處理辦法
for(const q of ['公會會員可以查帳嗎','我們商業同業公會會員想看帳冊可以嗎','公會會員可以看財務報表嗎','公會會員代表想查帳理事長不給看']){
  const a=get(q);assert.match(a.title,/^公會會員想看帳/,q);assert.match(a.summary,/工商團體財務處理辦法第29條/,q);assert.doesNotMatch(a.summary,/社會團體財務處理辦法/,q);
}
for(const q of ['公會決算什麼時候要報','商業同業公會決算幾月要送縣府','工業會的決算期限是什麼時候'])
  assert.match(get(q).title,/^公會決算：.*五月底前/,q);
assert.match(get('公會預算什麼時候要報').summary,/工商團體財務處理辦法第11條/);
assert.match(get('公會的帳要保存幾年').title,/永久、十年、五年、三年/);
for(const q of ['公會要查會員的帳嗎','公會監事查帳被拒絕怎麼辦','醫師公會決算什麼時候要報','協會會員可以查帳嗎','公會的帳戶要留幾年','公會會員查帳發現挪用怎麼辦'])
  assert.doesNotMatch(get(q).title,/^公會(會員想看帳|決算：|預算：)/,q);
console.log('ok test-daily-20261209f');
