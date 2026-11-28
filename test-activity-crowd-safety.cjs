const assert=require('node:assert/strict'),f=require('./activity-crowd-safety');
const q=[
 ['協會晚會門口有人群一直往前擠、有人倒了、志工還想讓外面的人繼續進。現在先做哪三件？','先打119'],
 ['我們社區活動進行中，出口被攤位堵住、有人在喊喘不過氣、排隊的人擠進門、場主不在、主辦要先找誰？','先打119'],
 ['不是已經有事故，我們合作社下個月辦市集：有入場上限、排隊動線、兩個門、輪椅通行、攤位佔通道、同時散場、現場誰負責停止入場。要怎麼先安排？','活動人流規劃'],
 ['協會在室內活動現在人越擠越多，不是演練。入口還在放人、出口被桌椅擋、好幾人跌倒、有小孩和坐輪椅的、有人喘不過氣、志工在找場主、另一側不知道能不能通、旁人想衝進去拉人、外面也還排隊、活動還能不能接著辦？','先打119'],
 ['不是已經有人倒地，我分不清是只是排隊、出入口被擋住，還是已經有人被擠傷；先讓我選。','先分人潮推擠'],
 ['更正，不是等候排隊：出口被桌子擋住，現場還沒有人受傷，也沒有失火。','出口被擋'],
 ['場館入口人越擠越多，幾個人很喘、有人受困。可以鎖出口防止新的人進來嗎？','先打119'],
 ['社區下週活動要規劃排隊動線，萬一有人跌倒要怎麼分工？','活動人流規劃']
];
for(const [s,t] of q){const a=f(s);assert(a?.title.includes(t),[s,a?.title]);assert(a.refs.length);}
const p=f(q[4][0]).choices;assert.equal(p.length,3);p.forEach((a,i)=>assert.match(f(a.question).title,[/先打119/,/出口被擋/,/活動人流規劃/][i]));
const z=JSON.stringify(f(q[3][0]));assert.match(z,/不能以停入場為由鎖住出口/);assert.match(z,/輪椅/);assert.match(z,/不衝進人潮拉人/);
for(const s of ['協會要選會員大會議程，可以開視訊嗎','場館電梯卡住有人出不來','活動現場濃煙，出口被擋住沒看到傷者','再設一個輪椅席有什麼規定','網路票券一直排隊外流'])assert.equal(f(s),null,s);
console.log('PASS active crowd danger, venue obstruction, planning, accessibility, selectors, fire exclusion');
