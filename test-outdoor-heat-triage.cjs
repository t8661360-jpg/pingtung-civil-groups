const assert=require('node:assert/strict');
const {route}=require('./outdoor-heat-triage');
const txt=a=>[a.summary,...a.steps.flat()].join('\n');
const cases=[
 ['協會戶外志工活動很熱，有人頭暈又噁心，現在還清醒。要先停工休息還是繼續等保險？','mild',/完全清醒、能正常吞嚥/],
 ['不是有人不舒服，是下週戶外志工活動在高溫，還有受僱工讀生。如何分改時段、遮陰補水、急救安排與志工保險？','plan',/遮蔭通風/],
 ['屏東協會辦戶外闖關，一個參加者突然神智混亂、叫不太醒，另一位只是覺得熱。要不要先打119、可以灌水嗎、現場還要停止活動嗎？','urgent',/不要灌水/],
 ['協會同場有志工、受僱工作人員和民眾，在高溫日戶外清理，工作人員昏倒、另兩人燥熱頭痛，主辦說要照流程先填就醫資料和打電話問保險。先後怎麼分，主辦要停止什麼、哪些留紀錄？','urgent',/受僱工讀生/],
 ['戶外活動有人熱到昏倒，先救護還是保險？','urgent',/立刻打119/],
 ['更正，沒有真的昏倒，是下週的演練，問戶外高溫預防和志工保險。','plan',/事先預防/],
 ['我不確定要選活動前預防、有人頭暈、還是有人意識不清，能先選嗎？','unknown',/不用等選完/],
 ['活動還沒開始，不過有人現在熱到昏倒，也有工讀生在現場。','urgent',/立刻打119/],
 ['協會明天高溫戶外活動，預防有人會昏倒，大家如何輪休？','plan',/輪替/],
 ['協會戶外突然昏倒，頭撞到了，不知道原因，先叫119嗎？','urgent',/不要自行認定中暑/],
 ['太陽好大，協會辦活動要怎麼安排？','plan',/緊急分工/],
];
for(const [q,kind,want] of cases){const a=route(q);assert.equal(a?.outdoorHeatContext.kind,kind,q);assert.match(txt(a),want,q);}
const m=route(cases[6][0]);assert.equal(m.choices.length,3);
for(const [i,k] of ['plan','mild','urgent'].entries())assert.equal(route(m.choices[i].question,m.outdoorHeatContext).outdoorHeatContext.kind,k);
assert.equal(route(m.choices[0].question),null);
for(const q of ['換題，很多人吃同一桌便當後腹瀉，廠商可以先拿走剩下的嗎？','吃完活動餐現在呼吸困難、昏倒了，先打119嗎？','換題，8月會員大會開會通知什麼時候發？','我們只是討論廚房設備溫度過高，不是問人不舒服','補助演練如何核銷場地費？'])assert.equal(route(q,m.outdoorHeatContext),null,q);
console.log('verified outdoor heat emergencies, prevention, options, negation and scope controls');
for(const q of ['換題，真正需要急救的高溫中暑先打電話給誰？','疑似中暑要打給誰？','熱衰竭需要送醫嗎？','中暑了怎麼辦？']){
 const x=route(q,m.outdoorHeatContext);
 assert.match(x.title,/疑似中暑需要急救/);
 assert.match(x.summary,/立刻打119/);
 assert.match(x.summary,/若意識不清或無法吞嚥/);
}
assert.match(route('高溫下要做中暑急救演練，並沒有人受傷').title,/高溫活動開始前/);
for(const q of ['中暑的人已經送醫，接下來保險資料怎麼開？','做中暑急救教材怎麼找資料？','氣象署高溫警示目前幾級？','長輩走失有目擊落水要打119嗎？'])assert.equal(route(q,m.outdoorHeatContext),null,q);
assert.match(route('中暑已就醫但回來現在又昏倒要打119嗎？').summary,/立刻打119/);
