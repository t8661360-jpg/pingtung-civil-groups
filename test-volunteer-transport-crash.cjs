const assert=require('node:assert/strict'),a=require('./volunteer-transport-crash.js');
const q=["協會想叫已登錄的志工用自己的車接送長輩，還沒出車，先看什麼保險、可補油錢嗎、要不要查車況和駕照？","志工私家車接兩位長輩去據點，現在路邊撞了，有人流血、有一位說頭暈；先打哪支、可以把人扶上另一台車嗎、保險現在找誰、車還在路中怎麼處理、要怎麼留資料？","更正，已經報完案也看完醫生，不是有人現在受傷。是協會列冊志工用自己的車、長輩是乘客，車損、志工傷害、乘客醫療各找哪個保險、通知哪幾方、哪些證明、補助交通費能否照報、先做什麼？","不是公司有償載客，我們屏東社區協會有排好志願服務、用志工私車接送老人。但還沒開始：協會是否得替志工保險、強制汽車險保障誰、服務對象受傷能不能靠志工險、自己車損是否同一個險、交通券和油錢能否補、駕照和保單先查什麼、要不要先看機構規範、不能載時怎麼轉介、出事先打哪支、出事故後如何區分對團體跟對保險公司通報？","這筆我還不確定人是否受傷，志工開車接長輩有擦撞，可以讓我選「有人受傷／人沒事只有車損／還沒出車」嗎？","換一題，今年協會要把理監事聯席會排在115年12月22日，最晚何時通知？"],v=["用自己的車載長輩去協會活動剛車禍，她現在在座位上頭暈，大家想先拍照再找保險；第一步怎麼做？","不是現場車禍，是上週事故已處理，志工是唯一駕駛人而且車自己撞牆，乘客跟駕駛看醫生都能用同一張強制險嗎？","不是車禍也還沒出車，我們打算先查志工保單；若私車不能載，能找誰安排有合規的接送？","志工私家車載長輩擦撞，現在確定沒人受傷，只有車損，能把車移到路邊先報警嗎？","昨天志工開車載乘客車禍已經就醫，現在乘客又叫不醒，先找事故理賠嗎？","沒有車禍，協會場地老人跌倒且叫不醒，現在怎麼辦？","協會問志工意外險費用是否能向縣府申請補助，沒問接送。"];
for (const s of [q[0],q[3],v[2]])assert.match(a(s).title,/還沒出車/);
for (const s of [q[1],v[0],v[4]]){const ans=a(s);assert.match(ans.title,/打119/);assert.match(ans.summary,/110/);assert.match(ans.summary,/不要自行把傷者扶上另一輛車/);}
for (const s of [q[2],v[1]]){const ans=a(s);assert.match(ans.title,/已報案或就醫/);assert.match(JSON.stringify(ans),/駕駛本人的傷害不靠該車的強制險/);}
assert.match(a(v[3]).title,/只是車損：先打110/);
const c=a(q[4]).choices;assert.equal(c.length,3);
for (const [i,x] of c.entries())assert.match(a(x.question).title,[/打119/,/打110/,/還沒出車/][i]);
for(const s of [q[5],v[5],v[6],'有氣喘的長輩在大會突然喘不過氣，沒有接送','志工收到假廠商匯款帳號通知，還沒匯'])assert.equal(a(s),null,s);
console.log('volunteer transport: active injuries, no injuries, after incident, planning, choices, corrections and controls');
