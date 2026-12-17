// 2026-12-17 使用者回報：「115年12月15日召開大會，請問收支決算表要怎麼填報」答成財務報表怎麼填
const a=require('node:assert/strict');
const {verifiedRoundAnswer}=require('./round-fixes.js');
const T=q=>(verifiedRoundAnswer(q)||{}).title||'';
a.match(T('115年12月15日召開大會，請問收支決算表要怎麼填報'),/115年度還沒結束.*116年度工作計畫和預算/);
a.match(T('我們12月開大會決算要報哪一年'),/今年度還沒結束/);
a.match(T('116年3月開會員大會要提什麼決算'),/115年度決算/);
a.match(T('115年6月20日開大會收支決算表怎麼填'),/114年度/);
for(const q of ['收支決算表怎麼填','決算期間怎麼算','合作社12月開社員大會決算','12月要開大會要準備什麼'])a.doesNotMatch(T(q),/還沒結束|這次提的是|決算仍是/,q);
const s=verifiedRoundAnswer('115年12月15日召開大會，請問收支決算表要怎麼填報').summary;
a.match(s,/116年3月31日前/);a.match(s,/追認/);a.match(s,/08-7320415/);
console.log('大會日期對應決算年度：通過');
