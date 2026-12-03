const test=require('node:test'),a=require('node:assert/strict'),{assemblyVenueOrDate:r}=require('./association-rescheduled-notice.js');
const q='我們一般協會星期六開會員大會，本來的禮堂借不到，改同一條街的活動中心，時間和議程都不變，委託書只有日期沒寫地址、已發通知要怎麼補、有人沒收到新地址怎麼辦？';
const f='更正，日期也從十號挪到二十號，原通知都發了、原委託書寫十號，我們能直接沿用，申報紀錄的日子是不是照以前那一個？';
test('同日換地點有新通知，不把人員委託自動作廢',()=>{
 const x=r(q);a.equal(x?.questionState.focus,'oral-assembly-venue-proxy');a.match(x.summary,/不因換會場自動失效/);a.equal(r("不是要搬協會會址，只是原訂會員大會的宴會廳被取消，換到斜對面社區中心，日期時段議程都一樣，先前委託只寫日期，怎麼補通知？")?.questionState.focus,"oral-assembly-venue-proxy");a.match(x.steps.flat().join(' '),/補發清楚的新地點.*有人還沒收到.*不能強開/);
});
test('日期更正不沿用限定原日的委託，備查按實際閉會30日',()=>{
 const y=r(f,r(q).noticeContext);a.equal(y?.questionState.focus,'oral-assembly-venue-proxy');a.match(y.steps.flat().join(' '),/15日前.*重新出具.*實際閉會後30日/);
 a.equal(r(f),null);
 for(const k of ['我們一般協會正式搬會址，不是會員大會換場地，我持委託書問要怎麼通知','一般協會監事會換同日場地，委託書跟通知怎麼辦','普通合作社社員大會改日期，舊委託能用嗎，是否要重發通知','一般協會會員大會日期改到下個星期、有選舉，原委託和新通知如何處理','一般協會會員大會已經開完，當時改同日場地，委託和原通知都作為證據，怎麼處理'])
  a.notEqual(r(k,r(q).noticeContext)?.questionState.focus,'oral-assembly-venue-proxy',k);
});
