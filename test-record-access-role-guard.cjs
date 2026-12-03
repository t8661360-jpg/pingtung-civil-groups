const test=require('node:test');
const a=require('node:assert/strict');
const {route}=require('./record-access-role-guard.js');
const known='協會的帳要查，但我沒說自己是會員、監事還是一般民眾，哪種資料各要找誰？';
const unknown='另問，我在團體想查財務資料，但還沒說團體類型，也沒說我是社員、監事還是一般民眾，先需要知道什麼？';
test('known association splits roles without treating a list as the actual person',()=>{
 const r=route(known,{domain:'coop'});
 a.equal(r.recordAccessRoleContext.domain,'assoc');
 a.equal(r.choices.length,3);
 for(const [ii,rx] of [/向協會申請查閱/,/監事查核/,/一般民眾：先分/].entries()){
  const res=route(r.choices[ii].question,r.recordAccessRoleContext);
  a.match(res.title,rx);
  a.equal(res.choices,undefined);
 }
});
test('two missing facts mean select type then role with no stale role or organization',()=>{
 const r=route(unknown,{domain:'coop'});
 a.equal(r.recordAccessRoleContext.domain,null);
 const n=route(r.choices[1].question,r.recordAccessRoleContext);
 a.equal(n.recordAccessRoleContext.domain,'coop');
 const res=route(n.choices[0].question,n.recordAccessRoleContext);
 a.match(res.title,/社員或債權人/);
 a.match(res.summary,/第37條/);
});
test('leave already confirmed status and distinct legal disputes unchanged',()=>{
 for(const q of ['協會我是正式會員，我想查大會紀錄。','雖然沒說我是監事，但我是會員，想查協會會議紀錄。','我是一般民眾，想查協會的帳。','想查協會會議紀錄，沒交代身分，程序違法可否撤銷決議？','信用合作社沒說我是社員或監事，想看客戶財務資料。'])
  a.equal(route(q),null,q);
});
