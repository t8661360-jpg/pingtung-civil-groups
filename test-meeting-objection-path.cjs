const assert=require('node:assert/strict'),{route}=require('./meeting-objection-path');
const qs=["我們協會會員大會當天有效開會，修章案算同意票最後少一票，後來主持人說棄權一起算同意。會議紀錄已給縣府，會員當場要求記不同意沒被記，現在要怎麼查、怎麼更正、要再投嗎？","更正，不是章程，是協會罷免某理事。那天現場投了反對票、我也當場寫異議交主持人。結果公布後十五天是找協會或縣府，現在能要看什麼資料，原件要不要留？","換題：不是協會，是普通合作社社員大會決議買器材，主席不讓我表示程序異議，會議紀錄已送主管機關。不是選理事。要在何時跟誰提、要留什麼證明、申請就自動停止支出嗎？","如果又是普通合作社但改成選社員代表漏發票，而且我本人到場就反映。是走社員大會決議的一個月，或選舉另有程序、主管機關和提問方式？","那如果是我沒出席，宣布結果後要怎麼提異議？","普通合作社改選社員代表用通訊投票，收到結果後要怎麼提異議？",{"q":"大會普通決議或選舉結果有異議，要找誰？","choose":"協會的一般大會決議"},{"q":"大會普通決議或選舉結果有異議，要找誰？","choose":"協會的選舉或罷免"},{"q":"大會普通決議或選舉結果有異議，要找誰？","choose":"普通合作社的一般大會決議"},{"q":"大會普通決議或選舉結果有異議，要找誰？","choose":"普通合作社的現場選舉"},"換題：協會理事總辭如何遞補？","商業同業公會會員代表無法出席可以委託嗎？","已取得勸募許可，修繕捐款要改作別的活動，可以直接挪用嗎？","協會已登記社團法人，大會修章案少一票想把棄權算同意，其他會員反對，這樣可以嗎？","換題：普通合作社社務會有五個理事、五個監事，只有六人來，可以開會嗎？"];
const p=[];
for(let i=0;i<6;i++){p[i]=route(qs[i],p[i-1]?.meetingObjectionContext);assert(p[i],qs[i]);}
assert.match(p[0].summary,/棄權不能算成同意/);
assert.match(p[1].summary,/15 日內，以書面向協會/);
assert.match(p[2].summary,/1 個月內.*主管機關/);
assert.match(p[3].summary,/已出席.*當場/);
assert.match(p[4].summary,/3 日內.*郵戳/);
assert.match(p[5].summary,/不是現場.*不先套/);
const u=route(qs[6].q);
assert.equal(u.choices.length,4);
for(const [i,m] of [/保留原始/,/15 日內/,/1 個月/,/3 日/].entries())assert.match(route(u.choices[i].question,u.meetingObjectionContext).summary,m);
assert.match(JSON.stringify(route(qs[13])),/四分之三以上同意/);
for(const i of [10,11,12,14])assert.equal(route(qs[i],p[3].meetingObjectionContext),null,qs[i]);
assert.match(route('普通合作社選社員代表有錯，不是選理事，要向誰提選舉異議？').summary,/現場選舉/);
assert.equal(route('普通合作社罷免理事，出席時有提出異議，什麼時候要向主管機關反映？'),null);
console.log('separate building blocks for both organizations, four choices and opposite corrections passed');

// Clear negative and dual-intent ordinary cooperative cases.
const qNegStage=route('不是在問投票選理監事，是普通合作社社員大會的決議。我本人有到且當場說有異議，多久能向主管機關請求撤銷？');
assert.equal(qNegStage.meetingObjectionContext.kind,'cr');
assert.match(qNegStage.summary,/決議後 1 個月內/);
const qTwoDeadlines=route('普通合作社現場選舉我沒參加，另外同一次另有一般決議我也沒到，選舉結果異議跟一般決議撤銷各從哪天、找誰辦？');
assert.match(qTwoDeadlines.steps.flat().join(' '),/會議後 3 日內.*郵戳.*決議後 1 個月內/);
assert.equal(qTwoDeadlines.meetingObjectionContext.kind,null);
assert.match(route('普通合作社社員大會的一般決議，我有出席但是沒有當場異議，之後最晚何時可提請主管機關撤銷？').summary,/不能依合作社法第 49 條之 1/);
assert.match(route('普通合作社現場選理監事的選舉結果，我當天沒有出席，要多久內用書面提出異議？').summary,/3 日內.*郵戳/);
