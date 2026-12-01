const assert=require('node:assert/strict');
const {route}=require('./disciplinary-membership');
const qa=[
 ['我們一般協會章程沒寫自動退會，不是欠費，是會員有刑事判決。理事會能刪他名字、會員大會能除名嗎？他要不要先收到書面通知？','assoc',/不能用刪名.*資格當然消失.*出席人數三分之二.*沒有訂一律適用/],
 ['不是合作社，是一般協會，這個人不是自己退出，因為違反章程被要求除名，理事會可決定嗎？','assoc',/不能用刪名.*情節重大/],
 ['一般協會有人欠會費但期限還沒到，章程也沒有自動退會這條，可以先不給投票跟刪名嗎？','assoc',/會費還沒到期.*不發選票/],
 ['不是一般協會，是普通合作社。不是欠費，違反章程的社員能由合作社經理直接除名，還是要社員大會？是否還能陳述及提異議？','coop',/不是經理自己決定.*合計三分之二.*合計四分之三.*書面通知.*不把社員大會/]
];
for(const [q,group,want] of qa){const a=route(q);assert.equal(a?.disciplinaryMembershipContext?.group,group);assert.match(JSON.stringify(a),want);assert.doesNotMatch(JSON.stringify(a),group==='assoc'?/D0050112/:/D005009[13]/)}
const ctx=route(qa[0][0]).disciplinaryMembershipContext;
assert.match(route('更正：他有欠會費但期限還沒到，章程也沒有自動退會這條，可以先不給投票跟刪名嗎？',ctx).summary,/會費還沒到期/);
assert.match(JSON.stringify(route('那要用書面通知他嗎？',ctx)),/第14條.*沒有訂一律適用/);
const ask=route('會員違反章程被要求除名，理事會可以直接把名字刪掉嗎？');
assert.equal(ask.choices.length,2);
for(const c of ask.choices)assert.match(route(c.question,ask.disciplinaryMembershipContext).summary,/不是經理|不能用刪名/);
for(const q of ['換題：會員本人書面提出退會如何做？','本會章程明定欠費兩年視為退會，已積欠超過兩年，改選名冊可不可以刪名？','商業同業公會會員違反章程，能除名嗎？','普通合作社社員大會要提前幾天通知？','一般協會理事違反章程想解除理事職位，能罷免嗎？'])assert.equal(route(q,ctx),null,q);
console.log('disciplinary membership tests passed');
