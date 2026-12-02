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
const oral='另外換成縣府立案的一般協會，不是剛剛的信用合作社。一位會員收到口頭說被除名，只有理事長同意，大會根本沒表決。下週大會可不可以先不讓他投、也不算出席分母？他欠會費這點要不要另外查章程？';
const before=route(oral);
assert.equal(before?.preAssemblyExpulsion,true);
assert.match(JSON.stringify(before),/章程、繳費期限.*過半數.*三分之二.*三十日/);
assert.equal(before.choices,undefined);
const numbered='補一下：同一個協會的定期會員大會尚未開，這次要先表決除名又要選理監事；有 100 個有效會員含他，50 位已確定出席，另有一張委託給不是會員的家人。他不同意除名，可不可以直接不發選票、先把人從名冊扣掉、用剩下的人表決、再改選、事後再補會議紀錄？';
const chinese='下週還沒開大會，一般協會有效會員一百人，算上這位擬除名的成員。只有五十位確定會出席；有人委託給不是會員的女兒。先刪掉他再表決除名可以嗎？';
for(const q of [numbered,chinese]){
 const a=route(q,before.disciplinaryMembershipContext);
 assert.match(a.summary,/100名.*51名.*50位.*不足/);
 assert.match(JSON.stringify(a),/非會員親友.*不算代理.*三分之二.*三十日/);
}
assert.notEqual(route('商業同業公會尚未開會，先把被提議除名的會員刪掉嗎？')?.preAssemblyExpulsion,true);
assert.notEqual(route('協會會員大會昨天選完，有會員當場對選票有異議，後續要幾天內提書面？')?.preAssemblyExpulsion,true);
