'use strict';
const {test}=require('node:test');
const a=require('node:assert/strict');
const {route}=require('./founder-member-eligibility');
test('法人已入社：章程定5不能派6，每人1票',()=>{
 const x=route('普通合作社的法人社員已入社，章程寫可以派五位出席社員大會，那能派六位嗎？代表每人幾票？');
 a.match(x.summary,/最多可派 5 位.*各有 1 票.*超過該數/);
 a.deepEqual(x.refs.map(r=>r.title),['合作社法第49條']);
});
test('更正不是發起人；章程名額低於法律最高額',()=>{
 const x=route('更正，不是問要幾個發起人，是普通合作社既有的法人社員，章程定三名，現在想派第四名，表決權到底怎麼算？');
 a.match(x.summary,/最多可派 3 位.*各有 1 票/);
});
test('未說章程則不保證五席；口頭代理不算且限一名',()=>{
 const x=route('普通合作社有一個法人社員想派六位，另外一個普通社員要請人代出席。可用嘴巴講嗎、能同時代理兩人嗎？');
 a.match(x.summary,/名額按章程，最多 5 位/);
 a.match(x.steps.flat().join(' '),/書面委託另一位社員.*最多代理一名/);
 a.deepEqual(x.refs.map(r=>r.title),['合作社法第49條','合作社法第50條']);
});
test('對照：信用合作社、跨組織、真正入社和純創立不認成這個模組',()=>{
 for(const q of ['信用合作社的法人社員派六位代表投票可以嗎？','普通合作社與一般協會的法人社員派六位代表可投幾票？','普通合作社的法人想入社，需要派六位代表嗎？','普通合作社要成立，發起人只有六人，需要補到多少？']){
  a.notEqual(route(q)?.questionState?.focus,'cooperative-existing-legal-member-votes');
 }
});

test('章程只准兩位與章程名額未知分開',()=>{
 const x=route('普通合作社的法人社員章程規定只能派兩位，兩位都正當派了來表決，每人各有幾票？');
 a.match(x.summary,/最多可派 2 位.*各有 1 票/);
 const y=route('普通合作社已經成立，法人社員要派六個代表到社員大會投票；我們還不知道章程寫幾個，能不能直接把六個都算？');
 a.match(y.summary,/不知道章程.*不能直接把六個都算/);
});
