'use strict';
const test=require('node:test'),a=require('node:assert/strict'),f=require('./cooperative-assembly-calendar.js').failedOrdinaryCoopAssembly;
const initial='我們是普通合作社，120位社員只到60位，年度社員大會第一次就沒成會。決算能不能記通過、現場紀錄怎麼寫、可不可以明天就發通訊表決、不夠還要再通知幾天？';
test('初次流會：名冊分母、實到、決算及另行召集分開',()=>{
 const r=f(initial);
 a.match(r.summary,/120 名社員.*61 人.*60 人.*沒成會/);a.match(r.summary,/第一次流會不能直接/);
 a.match(r.steps.flat().join(' '),/7 日前.*書面/);a.match(r.steps.flat().join(' '),/未成會不能從當天起算/);
 const plain=f('我們普通合作社，社員一百二十個，第一次開大會只來一半，就散了。帳還能當通過嗎、要不要照實寫流會、現在可拿書面請全體投嗎？');
 a.equal(plain.failedCoopContext.total,120);a.equal(plain.failedCoopContext.present,60);a.match(plain.summary,/第一次流會不能直接/);
});
test('第二次書面另走十日；真正更正人數不能沿用未成會',()=>{
 const last=f(initial).failedCoopContext,r=f('更正，上一次也沒有成會，所以這是同一個普通合作社第二次流會，社員還是120人到60人。可以書面通信表決嗎？',last);
 a.match(r.summary,/120 名社員.*61 人.*60 人.*通信表決，期限至少 10 日/);
 a.match(r.steps.flat().join(' '),/不是只找沒來的人/);
 const change=f('更正，同一場社員大會實到61人，其他不變，真的成會嗎？',last);
 a.equal(change,null); // A bare quorum correction without failure/communication terms is handled by the ordinary quorum route.
 const positive=f('更正，同一場社員大會實到61人，社員總數一樣，這次不是流會，算有成會嗎？',last);
 a.match(positive.summary,/已達出席門檻/);a.doesNotMatch(positive.summary,/期限至少 10 日/);
});
test('真正解散及特殊合作社不改；一般協會不同',()=>{
 a.equal(f(initial.replace('普通合作社','信用合作社')),null);
 a.equal(f('普通合作社社員大會有112人到場，如何決議解散？'),null);
 a.equal(f(initial+'，另要辦理選舉'),null);
 const r=f('另問一般協會，會員大會120人只到60人，第一次流會。理事會能用合作社流會兩次後通信表決的方法嗎？');
 a.match(r.summary,/一般協會.*不能依合作社法第51條/);
});
