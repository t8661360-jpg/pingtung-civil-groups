'use strict';
const assert=require('assert');
const r=require('./round-fixes.js');
const ask=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
// 問「縣府幾天內處理完章程核備」不能答成團體自己的30日送件期限
for(const q of ['章程核備送縣府後，縣府幾天內要處理完','章程送縣府要多久才會核備下來','章程報上去以後主管機關多久會回覆']){
  const a=ask(q);
  assert.match((a&&a.title)||'',/沒有訂縣府的審查期限/,q);
}
// 問團體幾天內要送件，仍答30日
for(const q of ['章程修改後幾天內要報縣府','章程改了多久內要送縣府核備','修改章程縣府規定幾天內要送']){
  const a=ask(q);
  assert.match((a&&a.title)||'',/章程修改後30日內要報縣府核備/,q);
}
console.log('ok test-daily-20261210b');
