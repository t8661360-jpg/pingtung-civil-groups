'use strict';
const assert=require('node:assert/strict');
const {route}=require('./association-ballot-validity');
const fs=require('node:fs');
const qs=[
 '一般消費合作社不是協會，這次選舉有選票多圈一名還蓋錯章，能只把超出的一格劃掉嗎？',
 '普通合作社選社員代表，不是協會。最多圈兩人，票上畫三個人，能只刪多的一個嗎？',
 '普通合作社改選，一張票多圈一個，另一張票沒有蓋合作社圖記，選務人員可在開完票後補章或刪圈嗎？',
 '不是信用合作社，是普通合作社，選票超過應選名額，開完了現在能只算原來兩個嗎？'
];
for(const [i,q] of qs.entries()){
 const a=route(q);
 assert.match(a.title,/普通合作社.+整張無效/,q);
 assert.match(a.steps.flat().join(' '),/第3至6款.*分別包封.*任期屆滿/,q);
 assert.match(a.refs[0].source,/D0050022/);
 if(i===0||i===2)assert.match(a.summary,/第19條.+不可事後補章/);
}
assert.equal(route('信用合作社不是協會，選票多圈一個可以改嗎？'),null);
assert.equal(route('合作社社員代表選舉，有一張票同一人圈兩次，沒有超過額數'),null);
assert.match(route('換題，一般協會選理事應選5人，票上填了六位，怎麼計？').title,/整張選票無效/);
assert.match(fs.readFileSync(__dirname+'/index.html','utf8'),/association-ballot-validity\.js\?v=20261201-ballot-validity-issued1-coop1/);
const prior=route(qs[0]).ballotValidityContext;
const follow=route('補充，這張選舉票多圈一位；另一張沒蓋社章，也可以補章嗎？',prior);
assert.match(follow.title,/普通合作社.+整張無效/);
assert.match(follow.summary,/不可事後補章/);
assert.equal(route('換題，選舉票多圈一位，要怎麼算？',prior),null);
