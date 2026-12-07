const {test}=require('node:test');
const a=require('node:assert/strict');
const {datedAssociationNotice:f}=require('./association-notice-dispatch-delivery.js');
test('會議日期與首次發出、收件或閉會日期分開',()=>{
 let v=f('一般協會會員大會四月十八日，只知道通知四月四日收到，實際發出日不知道；這樣可以直接說超過期限嗎？如果尚未開，會議紀錄的期限開始了嗎？');
 a.match(v?.summary??'',/相隔 14 天.*不能用收到日直接判逾期/);
 a.match(JSON.stringify(v.steps),/尚未召開.*實際閉會後 30 日/);
 v=f('更正，第一次發是在四月四日，不是四月三日。一般協會會員大會仍四月十八日、非緊急；夠不夠，實際當天開完紀錄又要多久報？');
 a.match(v?.summary??'',/4月4日發出.*未達通常會前 15 日/);
 v=f('另問一般協會理事會四月十八日，四月四日才發通知，不是會員大會；通知足夠嗎，普通理事會紀錄要一律三十天報嗎？');
 a.match(v?.summary??'',/4月4日發出.*已達通常會前 7 日/);
 a.match(JSON.stringify(v.steps),/自行留存.*不是所有會議都要 30 日內報備/);
 for(const q of ['普通合作社社員大會四月十八日，四月四日才發通知，夠不夠？','一般協會會員大會四月十八號開，四月三號首次發出通知，不是緊急會，這樣提前幾天、夠不夠？','一般協會例行理事會四月十八日，通知改期到四月四日，多久要發夠嗎？','一般協會會員大會因緊急事故召集臨時大會四月十八日，四月十七日通知才送達，來得及嗎？']) a.equal(f(q),null,q);
});
