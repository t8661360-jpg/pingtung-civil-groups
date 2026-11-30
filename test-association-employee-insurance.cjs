const assert=require('node:assert/strict'), f=require('./association-employee-insurance'), fs=require('node:fs');
for(const q of ['一般協會只雇一位兼職助理，不是志工，有薪水。勞保、就業保險和職災保險都要加嗎？','職災保險、就保先問。協會請了工讀生，不是志工，勞保又要不要？','我們是協會，會計是有固定工時的臨時工，說不用加任何保險，只能保志工險，這樣對嗎？']){
 const ans=f(q);
 assert.equal(ans.direct,true,q);
 assert.equal(ans.refs.length,4,q);
 assert.equal(ans.steps.length,3,q);
 assert.match(ans.steps[0][1],/未滿5人不代表所有保險都免辦/);
 assert.match(ans.steps[1][1],/即使只有1位兼職員工/);
 assert.match(ans.steps[2][1],/於到職當日申報/);
}
assert.match(f('補充一下，對方已在工會加保，協會還要怎麼辦？',true).steps[3][1],/不免除實際雇主/);
for(const q of ['換一題，對方在工會已加保，還要幫他申報嗎？','合作社受雇工人不是社員，工讀生應由誰加職災保險？','協會只是志工，沒有僱傭關係，應保志工險嗎？','想聘理事長的女兒當總幹事，要報備和加保嗎？','協會已撤銷立案，舊理事長可以提領嗎？','協會聘一位會計預算要送會員大會嗎？'])assert.equal(f(q,true),null,q);
const s=fs.readFileSync('index.html','utf8');assert.match(s,/verifiedAssociationEmployeeInsurance\?\.\(q,heldAssociationInsurance\)/);assert.match(s,/association-employee-insurance\.js\?v=20261130-employee-insurance/);
