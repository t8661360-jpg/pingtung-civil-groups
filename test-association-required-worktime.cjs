const assert=require('node:assert/strict'),a=require('./association-required-worktime');
const q=["我在協會本來是員工，理事長叫我下班留一小時無薪當志工；這會算工時嗎、先留什麼資料、能選補休而不是加班費嗎？","我們屏東協會的行政兼職平常星期五下班，理事長要求禮拜六參加活動和教育訓練，不去會被扣薪；週六怎麼算、工作群要記什麼、可要求他一定補休嗎、找哪個單位問、訓練費可否逕扣工資？","更正，不是一般協會，工人由勞動合作社派到現場，但我是受僱職員，不是社員領分配；活動提前到達、待命不能離開、用自己的交通時間、休息能否外出、出勤如何記、加班如何處理、先找誰釐清？","我們是屏東立案的非營利協會，不是志工自行來幫。一位行政約聘每週要固定打卡，平日晚間被叫到據點等貨、接公務電話，星期六說是強制教育訓練。怎麼判斷是不是勞工、待命算不算、一般通勤是否一併算、週六要先查哪種日別、打卡外怎麼證明、加班費與補休誰能選、未休完怎麼辦、一個人值班保險在哪問、哪些可以先跟雇主核對、要申訴找誰？","那如果離開前我還被要求打卡，休息時間可算嗎？","不知道算「雇主要求加班／自願留著幫忙／遠端仍被要求待命」，可以先選嗎？","換題：我是一般協會，115年12月27日開理事會，最晚何時通知？","我們協會招募完全自願參加的志工，想知道志工能不能當理事？","社區據點志工跌倒現在叫不醒，我是協會員工，現在怎麼做？","我們合作社社員要怎麼分配盈餘？",{"q":"不知道算「雇主要求加班／自願留著幫忙／遠端仍被要求待命」，可以先選嗎？","choose":["雇主要求留下或參加訓練"]},{"q":"不知道算「雇主要求加班／自願留著幫忙／遠端仍被要求待命」，可以先選嗎？","choose":["可自己決定是否當志工"]},{"q":"不知道算「雇主要求加班／自願留著幫忙／遠端仍被要求待命」，可以先選嗎？","choose":["下班後在家被要求待命"]}];
for(const s of q.slice(0,4)){const x=a(s);assert(x?.requiredWorktimeContext,s);assert.match(JSON.stringify(x),/加班費是原則.*雇主不得一律指定.*原加班/);assert.match(JSON.stringify(x),/逐日記到分鐘.*五年/);}
assert.match(JSON.stringify(a(q[2])),/社員分配.*另外受僱.*派工單/);
assert.equal(a(q[4],a(q[2]).requiredWorktimeContext).requiredWorktimeContext.coop,true);
assert.match(JSON.stringify(a(q[3])),/一般住家往返固定工作地的通勤通常不計/);
const opts=a(q[5]).choices;
assert.equal(opts.length,3);assert.match(a(opts[0].question).summary,/工作時間/);assert.match(a(opts[1].question).summary,/自行決定/);assert.match(a(opts[2].question).summary,/不等於整晚/);
for(const z of q.slice(6,10))assert.equal(a(z,{coop:true}),null,z);
assert.equal(a('協會理事與顧問可以領出席費嗎？'),null);
assert.equal(a('我們非營利協會只有一名員工，用什麼資料加勞保？'),null);
console.log('Association controlled work time: compulsory training, cooperative employee, remote wait, genuine volunteer, overtime choices and reset');
