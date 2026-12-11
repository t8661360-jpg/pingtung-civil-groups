// 每日巡檢 2026-12-08：臨時大會怎麼開先講召開時機；改選文件在拆題時也列得出清單
const fs=require('fs'),assert=require('assert');
const rf=fs.readFileSync('round-fixes.js','utf8');
assert(rf.includes('臨時會員大會怎麼開：先符合召開時機'));
const Q=require('./question-understanding.js');
const a=Q.resolve('改選理監事要附哪些資料',{electionDocuments:['開會通知書','選舉票']});
assert(a,'documents');
const text=JSON.stringify(a);
assert(text.includes('開會通知書、選舉票'));
assert(!text.includes('下方應備清單'));
console.log('test-daily-20261208g OK');
