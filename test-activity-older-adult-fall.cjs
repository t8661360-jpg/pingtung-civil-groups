const assert=require('node:assert/strict');
const f=require('./activity-older-adult-fall');
const h=require('./activity-head-injury');
const main='長輩參加社區活動跌倒';
const a=f(main);
assert.match(a.summary,/先不要急著扶起.*呼吸正常.*打119/);
assert.equal(a.choices.length,3);
assert.match(f(a.choices[0].question).summary,/清醒、呼吸是否正常.*打119/);
assert.match(f(a.choices[1].question).summary,/醫護已接手.*不用就同一件事重打119/);
assert.match(f(a.choices[2].question).summary,/沒有實際傷者.*演習不實際撥打119/);
assert.match(f('老人家在活動中心跌倒了').summary,/先不要急著扶起/);
for(const q of ['剛剛社區銀髮班的阿公滑倒，說髖部痛站不起來，現在怎麼辦？','長輩參加樂齡班摔了一跤，血一直流','有人在活動絆倒，痛到爬不起來','更正：現在長輩站不起來', '那他呼吸不正常呢？']){
 assert.match(f(q,a.headInjuryContext).summary,/^先打119/,q);
}
assert.match(f('昨天社區活動有位長輩跌倒，已經送醫，現在協會要怎麼記錄和通知保險？').title,/長輩已送醫/);
assert.match(f('已經送醫',a.headInjuryContext).title,/長輩已送醫/);
assert.match(f('長輩在活動中心跌倒，已經送醫，出院後突然叫不醒').summary,/^先打119/);
assert.match(f('不是有人跌倒，我們在做長輩防跌演練，要怎麼安排？').title,/長輩防跌/);
for(const q of ['協會辦長輩活動還沒開始，需要買公共意外責任保險嗎？','協會要買長輩跌倒意外保險','換題：我們理事會要幾天前通知？','長輩反映會費太貴想退會','協會舉辦社區活動應不應該投保？']){
 assert.equal(f(q,a.headInjuryContext),null,q);
}
assert.match(h('長輩活動跌倒後撞到頭，叫不太醒，怎麼辦？').summary,/立刻打119/);
console.log('older adult activity fall: intent, choices, follow-up, safety, insurance boundary passed');
