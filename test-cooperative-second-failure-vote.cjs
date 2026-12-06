'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {route}=require('./cooperative-second-failure-vote.js');
const cancel='普通合作社不是信用合作社。第一次社員大會人數不夠流會，第二次只是宣布取消，沒有走到開會人數的確認。理事會可不可以說已經流會兩次，直接改通信表決，並只給社員八天回覆？';
test('實際流會和事先取消不同，第二次事實更正後才改分支',()=>{
 const a=route(cancel);assert.match(a?.summary,/一次流會加一次取消/);assert.match(a.summary,/不能依第51條/);
 const b=route('只把第二次更正為已如期召集、現場確認人數不足而確實流會；其他不變，理事會能不能改通信？',a.failedCoopContext);
 assert.match(b?.summary,/才可以依第51條/);assert.match(b.steps.flat().join(' '),/全體社員.*最少十日.*不夠/);
 const c=route('普通合作社第一次流會，第二次現場確認人數不足而流會，通信表決給18天是否可以？');assert.doesNotMatch(c.steps.flat().join(' '),/不夠/);
});
test('第二次性質不明只追問該事實；兩索引分別續答並保留八日',()=>{
 const a=route(cancel);
 const b=route('如果第一次確實流會，但我現在只知道第二次沒有開完，不知道是取消還是點名後人數不足，可以當成流會兩次嗎？',a.failedCoopContext);
 assert.equal(b?.choices?.length,2);
 for(const [i,re] of [/不能依第51條/,/才可以依第51條/].entries()){
   const z=route(b.choices[i].question,b.failedCoopContext);assert.match(z?.summary,re);assert.match(z.steps.flat().join(' '),/不足十日/);
 }
});
test('不攔截換題、跨組織或其他表決，不能無前文按索引',()=>{
 const a=route(cancel);
 assert.equal(route('換新題：一般協會會員大會何時報備？',a.failedCoopContext),null);
 assert.equal(route('櫃檯確認合作社第二次:failed'),null);
 assert.equal(route('信用合作社第一次流會，第二次取消，能改通信表決嗎？'),null);
 assert.equal(route('普通合作社第一次流會，第二次因人數不足流會，另一家協會能仿照通信表決嗎？'),null);
});
