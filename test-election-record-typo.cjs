const assert=require('node:assert/strict');
const {route}=require('./association-roster-record-correction.js');
const cases=[
 '一般協會會員開完大會才發現新理事當選記錄上姓名同音寫錯，其實本人到場有簽到。已報縣府、候補以為要遞補，誰簽更正、印鑑和銀行要不要動？',
 '協會開完會員大會，新選的監事名字打成同音字，資料早就送縣府備查了。需要請候補上來、重留印鑑嗎？',
 '人民團體的當選名單上，新理事的名字少一字，備查後可以更正姓名嗎？',
 '社會團體選出理事後，才發現大會紀錄誤植姓名，已送件，但實際當選人沒換，要怎麼改？',
 '協會選出新監事，大會當選紀錄把他的姓名寫成別字，政府備查後怎麼勘誤？',
];
for(const q of cases){
 const a=route(q,true); assert.ok(a,q); assert.match(a.summary,/不會因此出缺/); assert.match(a.steps[0][1],/保留已簽的原件/); assert.match(a.steps[1][1],/不當成換人辦/); assert.ok(a.refs.some(x=>x.source.includes('flno=23')));
}
for(const q of [
 '我是協會當選理事，我的姓名寫錯，大會紀錄已報縣府，我本人要申請個資更正並索取副本。',
 '協會當天有原始簽到表，會員大會已報縣府可補送嗎？',
 '普通合作社社員大會新理事當選紀錄姓名誤植，已報縣府，候補能接嗎？',
 '協會大會已報縣府，團體會員改派代表後誰當理事，舊會議紀錄如何改？',
]) assert.equal(route(q,true),null,q);
assert.match(route('協會新理事當選紀錄姓名寫錯，已報縣府，但不是同一人。',true).title,/涉及不同的當選人/);
console.log('Election record typo: colloquial equivalents and nearby controls pass');
