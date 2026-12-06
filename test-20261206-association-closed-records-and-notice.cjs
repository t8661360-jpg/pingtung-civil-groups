const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./association-closed-records-and-notice');
test('three facts: actual assembly minutes, future regular board notice, ordinary board minutes',()=>{
 const q='我們是一般協會：上週會員大會已結束，紀錄還沒送；下週要開例行理事會，通知要何時寄；理事會開完是不是也要把紀錄送縣府？';
 const a=route(q);assert.equal(a.steps.length,3);
 assert.match(a.steps[0][1],/從實際散會.*30 日內報團體主管機關/);
 assert.match(a.summary,/理事會紀錄：紀錄原則上自行留存/);
 assert.match(a.summary,/理事會通知：由理事長召集。通常應於開會 7 日前/);
});
test('explicit negative notice does not turn completed records into rescheduling',()=>{
 const a=route('我們是普通協會，不是問下一次開會通知，我問大會已散會的紀錄什麼時候開始算，幾天內送縣府？');
 assert.equal(a.steps.length,1);assert.match(a.summary,/30 日內/);assert.doesNotMatch(a.summary,/7 日前/);
});
test('word order variants retain the supervisory notice vs prior minutes',()=>{
 const a=route('普通社會團體：例行理事會開完了紀錄是留存還是送主管機關？已經散會的會員代表大會紀錄應在幾天內報、從閉會還是整理完成算？下週例行監事會又要提前幾天通知？');
 assert.match(a.summary,/理事會紀錄：紀錄原則上自行留存/);assert.match(a.summary,/30 日內/);
 assert.match(a.summary,/監事會通知：由監事會召集人.*7 日前/);
});
test('scoped correction only updates the upcoming meeting',()=>{
 const a=route('一般協會下週例行理事會通知要提前幾天寄？前一次已散會的會員代表大會紀錄應當幾天內報，什麼時點算起？');
 const b=route('只更正第一個，下週是例行監事會；前一次仍是已經散會的會員代表大會。兩個程序分開講。',a.closedRecordNoticeContext);
 assert.match(b.summary,/30 日內/);assert.match(b.summary,/還沒開的監事會通知/);assert.doesNotMatch(b.summary,/還沒開的理事會通知/);
});
test('spoken ordinary board notice does not use pre-assembly or urgent rules',()=>{
 for(const q of ['我們普通協會要開平常那種理事碰面開會，不是會員大會喔，信最晚要提早幾天寄？','協會不是臨時有急事，就是平常例行理事會，通知單要在開會多久前送出？'])
  assert.match(route(q).summary,/7 日前通知/);
});
test('exclude separate governance aims, legal ambiguity, and other organization types',()=>{
 for(const q of ['商業同業公會下週理事會通知幾天，已開大會紀錄怎麼報？','協會緊急事故要開臨時理事會，開會前一天通知可嗎？','一般協會的會員大會已閉會，但未成會，要不要補送會議紀錄？','一般協會想辦改選，通知與前一次大會紀錄有什麼差別？','一般協會會員想看大會紀錄不想申請縣府資料']) assert.equal(route(q),null);
});
