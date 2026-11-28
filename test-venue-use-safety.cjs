const assert=require('node:assert/strict');
const {route}=require('./venue-use-safety.js');
const txt=a=>[a.summary,...a.steps.flat()].join('\n');
const a=route('屏東協會租二樓教室，一樓是住家。不知道使用執照上是什麼、有出口卻沒看到消防標示，可以先開班嗎？');
assert.match(txt(a),/租約或借用同意不等於/);
assert.match(txt(a),/縣府城鄉發展處建管/);
const stop=route('社區據點借用公所活動中心，颱風後有出口旁漏水、用桌子將門擋起來。消防滅火器、建築公共安全、避難動線怎麼分？能換小班嗎？');
assert.match(stop.title,/先停用/);assert.match(txt(stop),/不能因人少/);
const mixed=route('協會不是要改會址，而是租地下室上課，出口堆物，要做隔間和放瓦斯，有輪椅，口頭說有保險沒給保單，補助已核定。');
assert.match(mixed.title,/先停用/);
assert.match(txt(mixed),/輪椅使用者能通行與疏散/);
assert.match(txt(mixed),/先按核定函/);
assert.match(txt(mixed),/被保險人、活動地點與日期、承保項目及除外/);
const corrected=route('更正，不是地下室也不會煮食，是借國小室內活動中心一晚，沒有要更動隔間，只剩出口動線和保險不知道。要問什麼？',mixed.venueSafetyContext);
assert.match(corrected.summary,/沒有施工與烹飪/);
assert.doesNotMatch(txt(corrected),/先不要在這個場地開課/);
const menu=route('我不知道是消防設備、建築使用用途還是租借和保險問題，可先選嗎？');
assert.equal(menu.choices.length,4);
for(const [i,s] of ['避難動線','建築公共安全','消防設備檢修','投保'].entries())assert.ok(route(menu.choices[i].question,menu.venueSafetyContext).title.includes(s),s);
assert.equal(route(menu.choices[0].question),null);
assert.match(route('借用的活動中心目前冒煙了，要等承辦嗎？').summary,/撤離到安全處再打119/);
for(const q of ['換題，協會已縣府立案，法院登記要理事長一人簽嗎？','協會的戶外路跑要用道路和交管，場地要投保嗎？','協會會址只有招牌和通訊地址要改嗎？','志工要投保嗎？'])assert.equal(route(q,mixed.venueSafetyContext),null,q);
console.log('venue purpose, obstruction priority, correction, and four safeguarded choices passed');
for(const q of ['換題，協會活動室的出口用桌子擋住，能先縮小人數照開嗎？','用桌子擋住逃生門，協會活動室還能先讓大家上課嗎？','活動室的門之前堵住，桌子已搬走，但後門仍被雜物擋住，能辦嗎？']){
 const a=route(q,mixed.venueSafetyContext);assert.match(a.title,/先停用/,q);
}
for(const q of ['活動室出口原先用桌子擋住，桌子已搬走，場地方要再確認什麼？','借來的教室出口正常關著但未上鎖，消防標示要怎麼看？']){
 const a=route(q,mixed.venueSafetyContext);assert.ok(a,q);assert.doesNotMatch(a.title,/先停用/,q);
}
