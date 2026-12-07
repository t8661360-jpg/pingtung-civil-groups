'use strict';
const {test}=require('node:test');
const a=require('node:assert/strict');
const {route}=require('./founder-member-eligibility');
test('口語說只能派兩位與更正後的現行章程',()=>{
 for(const q of ['普通合作社法人已是社員，章程說可派兩位，派第三位也能算票嗎？每位有幾票？','更正只問合作社的法人社員不是問成立，章程現在只准派兩位，若派第三位能算、兩位各幾票？']){
  const x=route(q);a.match(x.summary,/最多可派 2 位.*各有 1 票.*超過該數/);
 }
});
test('假設的章程人數不是已核准名額',()=>{
 const x=route('普通合作社法人社員想派六位代表表決。還不確定章程說可派兩位，現在最多幾個？');
 a.match(x.summary,/名額按章程，最多 5 位/);
 a.doesNotMatch(x.summary,/最多可派 2 位/);
});
