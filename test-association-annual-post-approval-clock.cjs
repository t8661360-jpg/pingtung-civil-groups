const assert=require('node:assert/strict');
const route=require('./association-ordinary-annual-accounts.js');
for(const q of [
 '一般協會年度決算已經在會員大會通過，我只問這份何時送主管機關，不問帳是哪一段；會員大會閉會後三十日那一份也是同一份嗎？',
 '一般協會上年度決算已於會員大會決議通過，何時要向縣府報備？',
 '一般協會年度決算，想問會員大會過了後要多久報主管機關，不是問報表涵蓋期間。',
 '我們一般協會去年的帳已經給大會點頭了，資料要多快送縣府啊？不是問要記到哪一天。',
 '一般協會，先說不是每月那個收支表，是去年的決算，會員大會已經看過也通過。送縣府的時間從哪天算？',
 '一般協會年度決算是去年一整年，大會剛通過，決算何時送、會員大會紀錄也要一起備查嗎、兩個期限都從大會哪一天起算？',
]){
 const a=route(q);assert.equal(a.annualAccountsContext.explicitFilingClock,'approved',q);
 assert.match(a.summary,/沒有另訂.*全國統一期限/);
 assert.match(a.steps[1][1],/閉會後三十日/);
 assert.match(route('那大會紀錄從哪一天起算，要多久？',a.annualAccountsContext).summary,/該場閉會起算三十日/);
}
const interim=route('一般協會不是問年度決算，也沒開會員大會。理事會今天只看今年上半年的收支，這份平常報表是不是也一定要三十天送縣府？');
assert.equal(interim.annualAccountsContext.explicitFilingClock,'interim');
for(const q of [
 '一般協會上年度決算還沒有在會員大會通過，送縣府期限是幾天？',
 '一般協會年度決算，大會沒有通過，何時報主管機關備查？',
 '商業同業公會年度決算會員大會已通過何時報縣府備查？',
 '一般合作社已經通過年度決算要幾天內報備？',
 '一般協會上半年補助要多久核銷再送縣府？',
 '換一題，監事會今天的會議紀錄何時送主管機關？',
 ]) assert.ok(!route(q)?.annualAccountsContext?.explicitFilingClock);
console.log('validated filing intent, meeting-minutes follow-up and controls');
