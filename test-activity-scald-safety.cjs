const assert=require('node:assert/strict'),f=require('./activity-scald-safety'),e=require('./activity-electrical-safety');
const q=[
 ['協會共餐，志工剛被熱湯潑到手、起水泡、有人拿冰塊要敷，現在先做哪三件？','不要敷冰'],
 ['市集小孩剛被熱水燙到，衣服黏在皮膚，長輩想塗牙膏，傷在臉跟脖子，場地沒有急救員，先找誰？','先請人打119'],
 ['合作社不是現在有傷者，想演練熱飲攤位燙傷：兒童、誰負責、冷卻用水、要不要用冰、衣服處理、什麼時候打119、誰陪送醫。怎麼分？','燙傷演練'],
 ['社區協會的活動剛有人被熱湯潑到，不是演習。孩子的胸和脖子都紅、衣服黏、一直哭、旁人要放冰塊、有人拿藥膏、現場只有流動水、另一位大人只有手指一小塊、家長還沒到、要不要等看急救箱、活動剩半小時。怎麼先處理？','先請人打119'],
 ['不是有人真的燙傷，我想選只是小範圍、傷到臉或範圍大，還是只想排演。可以先分開嗎？','不用等選單'],
 ['先打給誰？剛被熱水濺到脖子，燙到的是小孩。','先請人打119']
];
for(const [s,t] of q){const a=f(s);assert(a?.title.includes(t),[s,a?.title]);assert(a.refs.length);}
const picks=f(q[4][0]).choices;
assert.equal(picks.length,3);for(const [i,c] of picks.entries())assert.match(f(c.question).title,[/不要敷冰/,/先請人打119/,/燙傷演練/][i]);
assert.match(JSON.stringify(f(q[3][0])),/另一位小範圍/);
assert.match(JSON.stringify(f(q[1][0])),/不要全身浸泡/);
const electric='更正：不是熱湯，是碰到漏電的插座後倒下，旁邊還沒確認斷電。';
assert.equal(f(electric),null);assert.match(e(electric).title,/有人疑似觸電/);
assert.match(JSON.stringify(e(electric)),/確認現場沒有觸電危險後才靠近急救/);
for(const s of ['協會熱水器瓦斯外洩，現在大家想吐','場地食品過敏臉腫喘不過氣','合作社把燙金背心支出改用會費','被強酸灼傷不是熱水燙傷'])assert.equal(f(s),null,s);
console.log('PASS scald severity, planning, repeated choices, electricity correction and adjacent exclusions');
