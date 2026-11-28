const assert=require('node:assert/strict'),f=require('./activity-earthquake-elevator');
const q=[
 ['社區活動中心正在搖，長輩坐輪椅，現在是先推他出去還是等停下來？','正在搖'],
 ['我們協會在活動中心剛遇到地震，已經不搖但牆裂、電梯停了，有人受傷，另外明晚還有核銷課程，現在該先做哪些事？','地震已停，有人受傷'],
 ['不是現在有地震，我們是合作社，下週想演練。室內、戶外跟輪椅使用者各有什麼不同？','地震演練'],
 ['更正，不是地震，是活動中心的電梯故障，有人困住現在出不來；其他人都沒事，這該找誰？','電梯裡有人受困'],
 ['我是聽障，屏東活動中心地震後電梯卡住，我能傳簡訊嗎？','不用等選單'],
 ['更正，電梯裡沒有人，只有門故障，我不能用電話。','電梯故障但無人受困'],
 ['人在電梯裡受困，這裡是高雄，我是聽語障，可以傳簡訊嗎？','電梯裡有人受困'],
 ['地震發生後，是停了還是在搖我不確定，想先給我選不同情況。','先分正在搖'],
 ['我是聽障，在屏東，地震停止搖晃後有長輩受傷，樓梯不能走，怎麼求救？','地震已停，有人受傷']
];
for(const [s,t] of q){const a=f(s);assert(a?.title.includes(t),[s,a?.title]);assert(a.refs.length);}
const opt=f(q[4][0]).choices;assert.equal(opt.length,2);assert.match(f(opt[0].question).title,/有人受困/);assert.match(f(opt[1].question).title,/無人受困/);
const find=a=>JSON.stringify(a).includes('0911-511-919');
assert(find(f(opt[0].question)));assert(!find(f(opt[1].question)));
assert(!find(f(q[6][0])));
assert(find(f(q[8][0])));
assert.match(JSON.stringify(f(q[0][0])),/先鎖住輪椅煞車/);
assert.match(JSON.stringify(f(q[1][0])),/不要搭電梯/);
assert.equal(f(q[7][0]).choices.length,3);
for(const s of ['協會申請地震補助要哪些發票？','佳冬鄉文化類人民團體有幾個？','無障礙活動要問電梯尺寸、廁所與輪椅席','手機被水沖走，現在要找誰？'])assert.equal(f(s),null,s);
console.log('PASS earthquake stages, wheelchair protection, elevator triage, text accessibility and locality');
