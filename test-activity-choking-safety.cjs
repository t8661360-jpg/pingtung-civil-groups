const assert=require('node:assert/strict'),reply=require('./activity-choking-safety');
const qs=[
 ['我們辦協會課程，剛剛有人吃東西噎住，講不出話、也咳不出來，先怎麼辦？','立即打119'],
 ['社區據點有長輩正在吃飯一直咳，但還能發聲。另一位突然不能講話，AED在門口，志工要先怎麼分？','兩人狀況不同'],
 ['不是現在有人噎到，我們合作社只是想演練，大人和一歲以下小孩可以用同一套動作嗎？','演練要分年齡'],
 ['換成是活動中心，有人以前嗆到已經送醫了，協會只是要改備餐，不是要叫救護車，現在該先做什麼？','人已送醫'],
 ['我不確定是還能咳、完全不能呼吸，還是我們只是要先做訓練。可以分開說嗎？','不等選單'],
 ['不到一歲的嬰兒一口粥噎到，完全沒有聲音、咳不出來，要怎麼求救？','立即打119'],
 ['活動中心吃完飯，長輩噎到但還能用力咳、能說話，現在要不要給他喝水？','還能有效咳嗽'],
 ['我不確定他幾歲，但剛剛噎住、咳不出來，該打給誰？','立即打119']
];
for(const [q,expected] of qs){const a=reply(q);assert(a?.title.includes(expected),[q,a?.title]);assert(a.refs.length);}
const picks=reply(qs[4][0]).choices;
assert.equal(picks.length,3);
for(const [i,c]of picks.entries())assert.match(reply(c.question).title,[/還能有效咳嗽/,/立即打119/,/演練要分年齡/][i]);
const child=reply(qs[5][0]);assert.match(JSON.stringify(child),/一歲以下嬰兒不同，不做腹部推壓/);assert.doesNotMatch(JSON.stringify(child),/清醒成人與較大孩童/);
const tw=reply(qs[1][0]);assert.match(tw.summary,/另一位還能有效咳嗽/);
for(const q of ['協會活動有人疑似溺水，救起後一直咳','協會餐會有人吃花生過敏呼吸困難，不是噎到','替員工報名CPR課程，要怎麼核銷','活動中心的人忽然整個倒下，我要拿AED嗎？','高雄升降機卡住，人正在裡面'])assert.equal(reply(q),null,q);
console.log('PASS choking triage by severity, multiple people, infant, prevention, alternatives');
