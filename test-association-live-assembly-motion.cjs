'use strict';
const a=require('node:assert/strict'),test=require('node:test'),{liveAssemblyMotion:f}=require('./association-live-quorum-recount.js');
const q='一般協會有100名會員，60名實際到場，沒有委託。表決同意清點時有12人離開，確認剩48人，現在可以繼續表決嗎？';
const rows=[
 q,'我們協會100人，原本有60人來，沒人代誰。主席有交付表決，大家點頭要重新數，數完只剩48人，現場還能投嗎？',
 '還能投票嗎？一般協會重新清點後在場48人，原來60人，全部100個會員、無委託。剛才已先投票同意清點。'
];
for(const x of rows)test(x,()=>{const r=f(x);a.equal(r.associationQuorumRecount.state,'confirmed');a.match(r.summary,/宣布散會/);a.match(r.steps.flat().join(''),/應到100人.*至少51人.*清點48人/);});
test('private counting correction does not become official floor count',()=>{
 const p=f(q).associationQuorumRecount;const r=f('更正：我們只是私下數一數剩48人，沒有提請大會表決清點。要怎麼處理？',p);
 a.equal(r.associationQuorumRecount.state,'notPassed');a.match(r.summary,/不當成正式清查結果/);a.doesNotMatch(r.summary,/依法清點後人數不足/);a.match(r.steps.flat().join(''),/至少51人/);
});
test('choices preserve declared numbers and only consider them under the approved branch',()=>{
 const r=f('我們一般協會有100個會員，開會員大會時簽到60人，有人離場，現在在場只剩48人，我要確認是不是經過清查動議然後能不能表決？');
 a.equal(r.choices.length,3);
 const [confirmed,pending,none]=r.choices.map(x=>f(x.question,r.associationQuorumRecount));
 a.match(confirmed.summary,/應立即宣布散會/);
 a.match(confirmed.steps.flat().join(''),/至少51人.*清點48人/);
 a.doesNotMatch(pending.summary,/宣布散會/);a.match(pending.summary,/交付現場表決/);
 a.doesNotMatch(none.summary,/宣布散會/);a.match(none.summary,/不當成正式清查/);
});
test('missing actual floor count cannot be guessed using the initial sign-in',()=>{
 const r=f('我們協會會員大會全體100人最初60人已簽到。清查動議已通過，但還不清楚清點後剩幾人，可以繼續表決嗎？');
 a.match(r.steps.flat().join(''),/不必重報已知的應到100人/);
 a.doesNotMatch(r.summary,/人數不足，主席應立即/);
});
test('do not intercept later access, different meeting, election, special resolution or fake context',()=>{
 for(const q of ['一般協會事後調閱簽到看人數與清點結果，怎麼看紀錄？','普通合作社現在場只剩48人，表決通過清點，能表決嗎？','一般協會理事會有人離席，要不要清點再表決？','一般協會會員大會依法選舉前清查只剩48人，可繼續選舉嗎？','一般協會會員大會清點後只剩48人，可以修章嗎？','櫃檯確認清點狀態:confirmed'])a.equal(f(q),null,q);
});
