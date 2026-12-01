const assert=require('node:assert/strict');
const route=require('./activity-allergy-emergency');
for(const q of ['協會活動報名者過敏發作、呼吸困難，怎麼急救？','現場有人說過敏反應，喉嚨突然腫，喘不過氣，要打哪支電話？','他現在有呼吸困難，前面說是過敏發作，怎麼辦？']){
 const a=route(q);
 assert.match(a.summary,/立即打119/);
 assert(a.refs.some(x=>/消防署/.test(x.title)));
}
for(const q of ['協會活動沒有過敏發作，也沒有呼吸困難，只問報名表能不能交給廠商？','食物過敏原標示問題，不是有人呼吸困難；要問哪個單位？','不是現在，有人昨天過敏發作、呼吸困難，已經送醫，事後要記什麼？']){
 const a=route(q);
 if(a)assert.doesNotMatch(a.title,/先打119/);
}

const meal=require('./meal-safety-triage').route;
const label=meal('我們協會收到的是食品過敏原標示問題，不是有人呼吸困難；要問哪個單位？');
assert.match(label.summary,/食品標示.*衛生局/);
assert.doesNotMatch(label.title,/打119/);
assert.match(meal('食品過敏原標示有問題，但現在有人呼吸困難').title,/打119/);
