'use strict';
const assert=require('assert');
const r=require('./round-fixes.js');
const get=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{})||{title:'',summary:''};
// 公會監事查帳要依工商團體財務處理辦法，不套社會團體法規
for(const q of ['公會監事查帳被拒絕怎麼辦','商業同業公會監事要查帳，理事長不給看怎麼辦','工業同業公會監事查帳被拒怎麼辦','公會理事會不給監事看帳冊']){
  const a=get(q);assert.match(a.title,/公會監事查帳被拒絕/,q);assert.doesNotMatch(a.summary,/社會團體財務處理辦法/,q);
}
assert.match(get('公會監事可以查帳嗎').summary,/工商團體財務處理辦法第35條/);
for(const q of ['監事查帳被拒絕怎麼辦','工會監事查帳被拒怎麼辦','公會會員可以查帳嗎','公會監事查帳可以帶會計師嗎','公會監事查帳發現帳目有問題怎麼辦'])
  assert.doesNotMatch(get(q).title,/^公會(監事查帳被拒絕|的帳由監事會)/,q);
console.log('ok test-daily-20261209e');
