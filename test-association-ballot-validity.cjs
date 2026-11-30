'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {route}=require('./association-ballot-validity');
const original=route('我們是一般協會，選理事應選九人，有一張勾了十人，整張作廢還是只扣超出的那一票？');
assert.match(original.title,/整張選票無效/);
assert.match(original.steps.flat().join(''),/第4至7款/);
const fix=route('補充，不是選九人，是會場決議本次每張最多圈四位，有人多圈一格、另一人少圈兩格，怎麼計？',original.ballotValidityContext);
assert.match(fix.summary,/少圈但至少一個清楚有效/);
assert.match(fix.summary,/完全空白則是無效票/);
assert.match(route('更正，只有少圈，不是多圈，選票不全空白也沒改，還有效嗎？',fix.ballotValidityContext).title,/少圈不一定無效/);
const coop=route('換題，不是協會，是普通合作社，投理監事時選舉票沒蓋社章但兩位監票員有簽名，能不能算有效？',fix.ballotValidityContext);
assert.match(coop.title,/監票員簽名不當然代替/);
assert.match(coop.summary,/出席過半數同意.+會議主席/);
assert.match(coop.refs[0].source,/D0050022/);
const before=route('我想問我們協會選票蓋錯選舉職稱，投票還沒開始，該重新發票嗎？如果已投進票匭，要怎麼留紀錄？');
assert.match(before.summary,/暫停發錯票/);
assert.match(before.summary,/不自行補章、塗改或抽換/);
assert.match(before.steps.flat().join(''),/結果宣布日起十五日/);
assert.match(route('我們是社會團體，選監事應選3位，票上圈選了4位怎麼算').title,/整張選票無效/);
for(const q of ['我們協會選票同一個候選人填兩次','換題，信用合作社的選票沒蓋圖記要補嗎？','工會理事選票圈太多怎麼算？','新成立協會要怎麼開銀行帳戶？','協會選票沒蓋章可以先投票嗎？']){
 assert.equal(route(q,original.ballotValidityContext),null,q);
}
assert.match(fs.readFileSync(__dirname+'/index.html','utf8'),/association-ballot-validity\.js\?v=20261201-ballot-validity/);
console.log('票面、圈選額數與圖記規則分流通過');
