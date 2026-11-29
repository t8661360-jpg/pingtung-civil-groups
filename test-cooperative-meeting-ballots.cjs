const assert=require('node:assert/strict');
const {route}=require('./cooperative-meeting-ballots.js');
const answer=q=>JSON.stringify(route(q));
for(const [q,good,bad] of [
 ['我們是一般合作社，250個社員要分組選社員代表，理事會才通過，沒報備可郵寄嗎？',[/還未備查，不要寄選票/,/章程還要明訂/,/不得委託代理/],[/應於15日內重開/]],
 ['代表已選完，合作社代表大會想視訊、線上選理事和通過財報，只備查過選社員代表',[/不能沿用/,/指揮中心解編/,/監事會審核/],[/先確認有沒有設社員代表的依據/]],
 ['合作社的社員大會流會兩次，財報修章七天回郵，另外用LINE選監事',[/至少10日/,/7日是第46條/,/選舉會議人數不足流會/,/一個月內檢具紀錄/],[]],
 ['合作社的社員代表大會流會兩次，寄給代表修章表決可以嗎？',[/不要直接套用/,/適用規定/],[/不要寄選票/]],
 ['合作社流會兩次，財報可以寄給社員表決嗎？另外理監事可不可以用LINE群組投票？',[/不能沿用/,/至少10日/],[]],
 ['信合社郵寄選社員代表是否可以？',[/專門選舉規定/,/G0380069/],[/超過200名/]],
 ['更正：不是合作社，是一般協會會員大會，章程有視訊條款，只報告年度決算，不選人',[/一般協會章程已明訂/,/人民團體法第25條/],[/合作社法第51條/]]
]){
 const s=answer(q);for(const r of good)assert.match(s,r,q);for(const r of bad)assert.doesNotMatch(s,r,q);
}
const ambiguous=route('合作社社員大會可以郵寄投票嗎？');
assert.equal(ambiguous.choices.length,3);
for(const {question,label} of ambiguous.choices){
 const a=route(question);assert.ok(a.title&&a.steps.length,label);
}
for(const q of ['合作社監事可以兼做會計嗎？','合作社普通修章需要原社員重新入社嗎？','協會幾天前寄開會通知？','新題：恆春鎮全部存續團體幾個？'])assert.equal(route(q),null,q);
console.log('合作社會議及選務途徑分流通過');
const j=JSON.stringify;
const first=route('我們是一般消費合作社，不是信用合作社。社員大會想全程用視訊開，還要改選理監事，投票可以直接在線上做嗎？');
assert.match(j(first),/改選要另開法定選舉會議.*領選舉票.*當場投票.*不能沿用已結束的防疫視訊措施/);
assert.equal(first.choices,undefined);
const hybrid=route('更正，不是全部視訊，只想讓幾個不能到場的社員在線上算出席和投票，人已經在現場的社員可以把自己的帳號借給他們投嗎？',first.coopBallotContext);
assert.match(j(hybrid),/不能借帳號代投.*第50條書面委託.*第23條交委託書/);
const second=route('那如果已經流會兩次，只要表決章程其他事項，不改選理監事，用紙本寄回可以嗎，至少要留幾天？',hybrid.coopBallotContext);
assert.match(j(second),/社員大會流會兩次以上.*全體社員.*至少10日/);
assert.doesNotMatch(j(second),/15日內重開/);
const creditNegative=route('我們信用合作社社員代表大會可否改成視訊，並同時線上選理事？',first.coopBallotContext);
assert.match(j(creditNegative),/專門選舉規定/);
assert.doesNotMatch(j(creditNegative),/第51條|200名/);
for(const q of ['另問，屏東協會12月20日開大會，怎麼寄通知？','換一題，屏東縣林邊鄉文化類團體有幾個？','一般合作社向合作社查年度財務報表可以嗎？','不是合作社，是一般協會要視訊選理監事。']){
 assert.equal(route(q,first.coopBallotContext),null,q);
}

const repCounts=["更正，不是協會，是一般合作社。共有240名社員，章程有分組；理事會想選24名代表，再用LINE群收理事選票。代表名額夠嗎，可以用同一個通訊辦法嗎？","我們一般合作社240個社員，章程有分組，想選24名社員代表，選代表與理事都想用電子投票，可以照同一份辦法嗎？","補充，還沒選理事，只問240名社員要用章程分組選24名代表，準備讓社員郵寄選票。備查完就能寄嗎？","更正，只有200名社員，是一般合作社。有人說選51個社員代表就可以改開代表大會，再順便用LINE投理事票，對嗎？","換個問題，信用合作社有240位社員，可以只選24名代表、用同樣的郵寄規則選理事嗎？","我們是普通協會，會員350人；是否能照合作社只選51個社員代表，然後再用電子方式選理監事？","一般合作社有220位社員，理事會只打算選22個代表，還想把社員代表選舉的通訊辦法拿去選監事。這樣可不可以？","補充，只有選社員代表，不選理監事，章程沒寫郵寄投票，但已有分組規則；理事會通過寄票就可以嗎？","我們一般合作社這次社員大會要改郵寄投票，可以嗎？"];
const detail=x=>[x.summary,...x.steps.flat()].join(' ');
for(const i of [0,1,2,6]) assert.match(detail(route(repCounts[i],i===2?route(repCounts[1]).coopBallotContext:null)),/第4條最少51位/);
for(const i of [0,1,3,6]) assert.match(detail(route(repCounts[i])),/不能.*改選理監事|不能把選社員代表/);
assert.match(detail(route(repCounts[3])),/未超過200人/);
assert.match(detail(route(repCounts[4])),/信用合作社/);
assert.equal(route(repCounts[5]),null);
assert.match(detail(route(repCounts[7],route(repCounts[1]).coopBallotContext)),/章程還要明訂/);
const localPicks=route(repCounts[8]).choices;assert.equal(localPicks.length,3);
for(const [i,x] of localPicks.entries())assert.match(detail(route(x.question)),[/分組核准不等於可以用郵寄/,/改選理監事/,/第51條/][i]);
