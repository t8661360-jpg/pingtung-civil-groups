const assert=require('node:assert/strict'),r=require('./activity-head-injury');
const q=["在協會活動，長輩跌倒撞到頭、剛剛有醒，現在叫他卻很難叫醒；要先扶起坐著、送去診所，還是打119？","不是被打或被推，是自己踩空撞到頭，長輩吃抗凝血藥、現在還能正常對話但想吐，說不想看醫生。可以先叫車送、要跟119或醫護說什麼、別讓他自己開車嗎？","社區活動樓梯有人跌倒撞頭、喊脖子痛，一旁是輪椅，有人想扶他站起看走得穩不穩，還有人想餵水、叫家屬、先拍影片，另一人反應正常但擦傷。怎樣分先後、誰通報和誰保護現場？","合作社跟協會辦戶外市集，一位長輩自己滑倒撞頭，剛能說話但一直吐，正在吃抗凝血藥，另一位小孩沒撞頭只是膝蓋擦傷；志工說要先抱上復康車、主辦說等場館、另一個只會手語、群組問能不能傳姓名和診斷、又想問活動保險證明。要怎麼分工、怎麼判斷能不能搬人、怎樣讓醫護接手和之後保存紀錄？","更正：不是正在有人跌倒，是已由救護車送醫了。我們只想回頭整理場地安全、通知家屬和保險的資料，不能又叫救護。","另問：合作社能否跟協會一起租一間辦公室？","我想先選：已送醫、剛跌倒後叫不醒、或下個月活動風險演練，現在沒事故，只是訓練怎麼應對。","補充：他是今天自己跌倒撞頭，正在吐，沒有被打也沒哽塞，沒有車撞到；可以先讓他站起來嗎？","不是跌倒撞頭，只是成人還能強咳但疑似食物卡住。","在屏東體育活動跌了一跤、撞到後腦、現在意識變差，自己聽語障沒法講電話，可以用哪個簡訊求救？"], e=["長輩頭撞到桌角但可以說話、還在服用抗凝血藥；是否要等出現昏倒才去急診？","在高雄活動撞到頭、一直吐，不能用語音，想用屏東消防局簡訊可嗎？","場地入口有人被推擠壓住、現在無法呼吸，有旁人想衝到人潮裡拉。","跌倒之前只是吃花生後嘴唇腫和喘，沒有撞頭。","志工膝蓋小擦傷，明確沒有跌倒也沒撞頭，只問一般活動保險。","剛碰到漏電的插座後倒下、身旁有水，請問先抓住他嗎？","我們協會只是想問以前長輩送餐時每年要不要保險，沒有受傷。","昨天已送醫，回家後又一直吐，剛剛撞到頭的同一人現在很難叫醒。"];
const z=x=>JSON.stringify(x);
const urgent=/先打119/, evalSoon=/儘速讓醫療評估/;
for(const i of [0,2,3,7,9]){const x=r(q[i]);assert.match(x.title,urgent,i);assert.match(z(x),/不要扶起/);assert.match(z(x),/正常呼吸/);}
for(const i of [1]){assert.match(r(q[i]).title,evalSoon);assert.match(z(r(q[i])),/抗凝血藥.+急診/);assert.match(z(r(q[i])),/不自行停藥/);}
assert.match(r(q[4],r(q[3]).headInjuryContext).title,/已送醫/);
assert.equal(r(q[5]),null);
assert.equal(r(q[8],r(q[7]).headInjuryContext),null);
const choices=r(q[6]).choices;assert.equal(choices.length,3);
choices.forEach((c,i)=>assert.match(r(c.question).title,[urgent,/已送醫/,/事前演練/][i]));
assert.match(z(r(q[9])),/0911-511-919/);
assert.doesNotMatch(z(r(q[3])),/0911-511-919/);
assert.match(r(e[0]).title,evalSoon);
assert.doesNotMatch(z(r(e[1])),/0911-511-919/);
for(const i of [2,3,4,5,6])assert.equal(r(e[i]),null,e[i]);
assert.match(r(e[7]).title,urgent);
console.log('PASS falls and neck injury, anticoagulant advice, after-care, modality, selectors and adjacent emergencies');
