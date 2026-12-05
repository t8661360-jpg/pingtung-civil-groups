'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const f=require('./chair-candid-questions.js').commercialFirstBoardClocks;
test('商業同業公會改選後的三種時點與核可例外分開',()=>{
 const a=f('商業同業公會改選大會閉會後多久要開第一次理事會？理事三年是大會那天開始算嗎？');
 assert.match(a.summary,/閉幕之日起十五日內/);assert.match(a.summary,/從本屆第一次理事會/);assert.match(JSON.stringify(a.steps),/沒有「一定要等到第7日」/);
 const b=f('我們屏東縣商業同業公會剛改選，哪一天開始算新理監事的三年、哪一日起十五日內送新理監事簡歷冊、那天開的理事會紀錄是不是從同一天起算十五日？');
 assert.match(JSON.stringify(b.steps),/就任後十五日內.*各場會議後十五日內/);
 const c=f('更正，不是第一次理事會已開，是還沒開。一般情形會員代表大會閉會後第十六天才想開第一次理事會，沒有主管機關核准。商業同業公會。');
 assert.match(c.summary,/已超過/);
 const d=f('更正，主管機關已書面核可另期。商業同業公會第一次理事會可以依准許日期而不是十五日內開嗎？');
 assert.match(d.summary,/依核可內容另期/);
 for(const q of ['一般協會不是商業同業公會，第一次理事會何時開？','商業同業公會每季至少開一次理事會嗎？','普通合作社選完第一次理事會，何時開？','商業同業公會聯合會的第一次理事會期限多久？','公會剛改選，第一次理事會幾時開？']) assert.equal(f(q),null);
});
