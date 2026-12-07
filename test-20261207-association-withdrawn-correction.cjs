const test=require('node:test'),assert=require('node:assert/strict');
const {explicitPrivateContactSplit}=require('./association-own-contact-priority');
test('explicitly replace own correction with access, without reviving the former request',()=>{
 const r=explicitPrivateContactSplit('只更正上一題的目的：我現在不是要改，只要向協會申請看我自己的資料或拿副本。協會收到後多久要決定？');
 assert.match(r.summary,/15 日/); assert.doesNotMatch(JSON.stringify(r),/30 日內|向持有錯誤資料的協會更正/);
});
