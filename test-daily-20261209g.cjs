'use strict';
const assert=require('assert');
const r=require('./round-fixes.js');
const get=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{})||{title:'',summary:''};
// 公會交際費、收據、領款蓋章要依工商團體財務處理辦法
for(const [q,re] of [['公會理事長可以用公款請客嗎',/^公會的交際、請客支出/],['商業同業公會可以編交際費嗎',/^公會的交際、請客支出/],
 ['公會沒開收據可以嗎',/^公會收到經費要開正式收據/],['公會收會費沒有開收據怎麼辦',/^公會收到經費要開正式收據/],['工業會收會費要不要開收據',/^公會收到經費要開正式收據/],
 ['公會領錢要蓋誰的章',/^公會提款/],['商業同業公會提款要幾個章',/^公會提款/]]){
  const a=get(q);assert.match(a.title,re,q);assert.match(a.summary,/工商團體財務處理辦法第/,q);assert.doesNotMatch(a.summary,/社會團體財務處理辦法/,q);
}
const mine=/^(公會的交際、請客支出|公會收到經費要開正式收據|公會提款)/;
for(const q of ['協會理事長可以用公款請客嗎','協會沒開收據可以嗎','協會領錢要蓋誰的章','醫師公會領錢要蓋誰的章','公會買東西廠商沒開收據怎麼辦','公會捐款收據可以抵稅嗎','公會理事長當選要請客嗎','公會理事長換人領款印章怎麼換','辦公會議可以請客嗎','公會會費收據遺失怎麼辦','同業公會發禮金給會員可以嗎','工業同業公會可以收非會員的贊助嗎，要開收據嗎'])
  assert.doesNotMatch(get(q).title,mine,q);
console.log('ok test-daily-20261209g');
