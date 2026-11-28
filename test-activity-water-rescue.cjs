const assert=require('node:assert/strict');
const aw=require('./activity-water-rescue');
const aed=require('./activity-aed-access');
function check(q,title,...xs){const a=aw(q);assert.ok(a,q);assert.match(a.title,title);for(const x of xs)assert.ok(JSON.stringify(a).includes(x),q+'：缺少 '+x);return a;}
check('社區協會戶外辦活動，發現有人溺水，沒有提 AED，先打給誰？',/立即打119/,'不要冒險下水','岸上','附近地標');
check('墾丁海灘看到小孩落海，人還在水裡，救生員現在沒看見，要打119還是118，志工直接下水可以嗎？',/立即打119/,'海巡118','落水人數','安全岸上');
check('剛剛有人溺水已拉上岸，沒有正常呼吸，旁邊的AED借不到，先怎麼做？',/剛救上岸/,'先打119','按指示','開擴音');
check('人在急診，協會問這次溺水紀錄要上網嗎？',/已由救護接手/,'不要公開傷者');
check('只是防溺演練不是現在有人溺水，社區辦水域活動先問救生員、場地和活動保險嗎？',/不是現場溺水/,'保險人');
check('演習都還沒開始，但現在有人真的掉進泳池，還在水裡。',/立即打119/,'救生員');
check('水域活動保險規劃若有溺水，是要先找急救窗口還是填單？',/不是現場溺水/,'119');
check('手機掉進水裡，現在有人也落水了，要打給誰？',/立即打119/,'岸上');
const pick=check('社區辦活動，想問一下溺水。',/如果正在溺水/,'立即打119');
assert.equal(pick.choices.length,3);
['立即打119','先打119','不是現場溺水'].forEach((text,i)=>assert.ok(aw(pick.choices[i].question).title.includes(text)));
for(const q of ['有人把手機掉進水裡，不是人','車輛落水要申請理賠','協會活動AED在門後，現在有人無反應','活動高溫有人疑似中暑','動物溺水怎麼辦','已送醫的中暑協會如何通知？','協會改選要公告嗎？'])assert.equal(aw(q),null,q);
assert.match(aed('換一題，場地有 AED 但假日鎖門，活動當天要向誰確認？').title,/先查當天AED/);
console.log('PASS activity water rescue');
