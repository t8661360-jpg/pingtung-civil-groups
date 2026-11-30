'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {route}=require('./association-ballot-validity');
const qs=["換題，協會選完才發現沒有選舉權的人領了一張票，不能知道投給誰，要不要直接扣他那一票、紀錄怎麼留、幾天內找誰？","我們協會剛開完票，有人沒投票資格卻領到選票，可以從最高票先扣一票嗎？我要去哪裡提書面異議？","不是合作社，也不是票印錯，是社區發展協會發票時把選票給了被停權的會員。已開票，多久要提出、選票要保留嗎？","補充，當時沒跟主席說，還能書面反映嗎？只留總票數可以嗎？","接著問協會同一次選舉，已開票才發現被停權的人領了選票；主辦只留總票數可以嗎？如果那時沒說現在還能反映嗎？","一般消費合作社不是協會，這次選舉有選票多圈一名還蓋錯章，能只把超出的一格劃掉嗎？","協會選理監事還沒開票，有沒投票資格的人拿到選票，該怎麼辦？","換題，協會選理事應選九人，有一張勾十人，整張作廢還是只扣一格？"];
let previous;
for (const i of [0,1,2,3,4]) {
 const a=route(qs[i],i===3?previous:undefined);
 assert.match(a.title,/開票後發現發錯票/);
 assert.match(a.summary,/不能從最高票或任一候選人名下自行扣票/);
 const steps=a.steps.flat().join(' ');
 assert.match(steps,/審定名冊.*發票與開票紀錄.*包封/);
 assert.match(steps,/自結果宣布日起十五日內，以書面向協會提出異議/);
 assert.match(steps,/收件後十五日內/);
 assert.match(steps,/任期屆滿且改選完畢/);
 assert.match(a.refs[0].source,/D0050093/);
 previous=a.ballotValidityContext;
}
assert.doesNotMatch(route(qs[5])?.title??'',/發現發錯票/);
assert.equal(route(qs[6]),null);
assert.match(route(qs[7]).title,/整張選票無效/);
assert.equal(route('換題，這場結果要保留多久？',previous),null);
assert.equal(route('補充，那開戶資料需要保留多久？',previous),null);
assert.match(fs.readFileSync(__dirname+'/index.html','utf8'),/association-ballot-validity\.js\?v=20261201-ballot-validity-issued1/);
console.log('開票後錯發、異議期限、資料保存與分流通過');
