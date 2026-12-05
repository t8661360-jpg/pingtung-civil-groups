const {liveAssemblyMotion:ask}=require('./association-live-quorum-recount.js');
const test=require('node:test');
const assert=require('node:assert/strict');
const facts=[
 '一般協會會員大會應到100人，本來有效出席60時第一個一般議案已依法表決通過，後來現場確實表決通過清查動議，清點後有效在場50人。第一個案會作廢嗎？第二個案還能投嗎？',
 '我們一般協會開大會，一百個要來。上一案人夠而且票也夠，已經合法投完。人走了以後，大會有投過清點那案，重新數過只剩50個。舊案算不算、新案可以再投嗎？',
 '不是問能不能事後補票。第二案還沒投，之前第一案已經在符合法定人數時合法通過。這是一般協會會員大會，應到100名，正式通過清查後當場重新數，現在50人。散會會把前案一起推翻嗎？'
];
test('official count 50 halts further voting without declaring an earlier legal vote void',()=>{
 for(const q of facts){const r=ask(q);assert.match(r.summary,/50 人.*立即宣布散會/);assert.match(JSON.stringify(r.steps),/不因後來依法清查不足就自動失效/);}
});
test('short changes correct the same meeting facts, and do not turn a vote that did not occur into a rejection',()=>{
 const v=ask('實際有效在場五十個，不是有人私底下估出來的，是當場已正式表決通過清查也點完。應到合計100。這場是一般協會會員大會，還能繼續嗎？');
 assert.match(v.summary,/50 人.*立即宣布散會/);
 const prev=ask(facts[2]).associationQuorumRecount;
 const corrected=ask('更正，第一個也還沒投，不是已經通過。原本應到100、正式清查50的事不變。兩案要怎麼記、紀錄30天從哪一天算？',prev);
 assert.match(corrected.summary,/50 人.*宣布散會/);
 assert.match(JSON.stringify(corrected.steps),/沒有表決寫成否決或通過.*實際閉會後30日內/);
 assert.doesNotMatch(JSON.stringify(corrected.steps),/不因後來依法清查不足就自動失效/);
 const next=ask('這回只改一件事：依法正式清點是五十一個在場，應出席100與其他情況維持。可以接著開嗎？',corrected.associationQuorumRecount);
 assert.match(next.summary,/51 人.*成會門檻/);
 assert.equal(ask('換個問題：一般合作社社員大會通過年度決算，要在多久之內書面報備？',next.associationQuorumRecount),null);
});
test('pending motion/private estimate and missing affirmative assembly are not silently treated as formal facts',()=>{
 const x=ask('另問，一般協會會員大會應到100，有人提出要照程序重新清查，不過還沒付表決。原本簽到60，有人私下估50。能直接說已經不夠人或前案無效嗎？');
 assert.match(x.summary,/不當成正式清查結果/);
 assert.doesNotMatch(x.title,/正式清點不足|依法清點不足/);
 assert.equal(ask('我們是一般協會，不是理事會，也不是合作社；100名應到，原本簽過60。當場確有通過動議，現場照程序清點過50名還在場。現在還能投嗎？'),null);
});
