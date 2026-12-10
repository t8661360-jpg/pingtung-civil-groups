const test=require('node:test'), assert=require('node:assert/strict'), v=require('./stalled-board-meeting');
const n=v.confirmedMonitorFailures, old=v.confirmedFailures;
const q='一般協會，只有監事會，不是會員大會，法定應出席五人、每回只有兩人親到，連續三次依法召集都未成會。主管機關可指定監事召集嗎？';
test('普通協會監事會五到二，三次流會指定監事而非理事',()=>{
 const a=n(q); assert.match(a.summary,/監事 5 人，至少 3 位本人出席；實到 2 位，未達成會門檻/);
 assert.match(a.summary,/連續 3 次依法召集.*原主管機關.*得指定一名監事/);
 assert.match(a.steps.flat().join(' '),/通知與送達證明.*簽到.*未成會紀錄.*不要.*公開群組/);
});
test('口語與否定順序加入；資料不足只先給條件不假定已合法召集',()=>{
 for(const w of ['我們一般協會只說監事自己開會，五個人都在任、每次只來兩個、連著叫了三回都開不成。縣府能不能另指定一個監事召集？','不是會員大會、也不是理事會，連續三次都沒湊夠。是一般協會的監事會，五名應出席、兩名到場。可以找原立案機關指定誰、保留哪些紀錄？','新案一般協會，目前確定是監事會，連著三次沒成，沒有說是否依法召集、尚不知通知和人數情況，機關一定要指定嗎？']){
  const a=n(w);assert.ok(a,w);assert.match(a.summary,/若三次都是依法召集且確實未成會.*得指定一名監事.*不是一定指定/);
 }
 const z=n('我們一般協會只說監事自己開會，五個人都在任、每次只來兩個、連著叫了三回都開不成。縣府能不能另指定一個監事召集？');
 assert.match(z.summary,/應出席監事 5 人.*實到 2 位/);
});
test('只更正次數或出席不沿用三次；不攔截其他團體、其他會議',()=>{
 const a=n(q);
 const b=n('同一個一般協會更正，只是連續兩次開不成，不是三次。監事仍5名應出席、實到2名，沒有其他逾期事由。能不能按照三次流會指定？',a.stalledBoardContext);
 assert.match(b.summary,/連續 2 次不足三次，不能僅依/);
 const c=n('更正同一個協會，前面監事總數照舊，每次實到3名，不是兩名，這樣還可報三次流會指定？',a.stalledBoardContext);assert.match(c.summary,/出席達門檻.*不認定已達連續三次/);
 assert.equal(n('換題，普通合作社的監事會三次沒開成，能直接用一般協會的主管機關指定程序嗎？',b.stalledBoardContext),null);
 assert.equal(n('一般協會理事會連著三次都通知了可是沒成會，該指定誰？'),null);
 assert.ok(old('一般協會理事會連著三次都通知了可是沒成會，能請縣府指定理事嗎？'));
 assert.equal(n('一般協會同天分開理事會與監事會，監事會連續三次沒成會，縣府可否指定？'),null);
});

const checkMonitorRemedy=require("./stalled-board-meeting.js").confirmedMonitorFailures;
const mr={"A": "一般協會監事會有依法通知，但連著三次都因人數不足不能成會。可請主管機關指定一名監事召集嗎？可以把三次流會直接當成無正當理由不召開、解除召集人嗎？要先準備哪些紀錄？", "B": "我們是一般協會，不是會員大會，是監事過半數已用雙掛號書面連署、召集人也收到了。第十六天還沒有開完，監事可以自己找一個人開嗎？要給主管機關什麼證明、機關可指定誰？", "C": "兩件不要混：一般協會理事會三回都有合法召集但都流會；監事會依章程該開的定期會，召集人無正當理由已超過二個會次完全沒叫大家開。哪件可指定誰、哪件才需要主管機關解除召集人？", "D": "更正，不是開了又流會，監事會目前只有兩次應開卻無故沒召開，不是超過兩次，也沒有過半監事書面連署。可以因已超過二個會次的規定解除召集人嗎？", "E": "換題：普通協會的會員大會會議紀錄閉會多久報備？"};
const mrB=checkMonitorRemedy(mr.B);
require('node:assert/strict').match(mrB?.summary??'',/收件後 15 日.*指定一名監事.*不能由監事們自行/);
const mrC=checkMonitorRemedy(mr.C,mrB.stalledBoardContext);
require('node:assert/strict').match(mrC?.summary??'',/得指定一名理事召集.*由主管機關解除監事會召集人/);
require('node:assert/strict').match(checkMonitorRemedy(mr.D,mrC.stalledBoardContext)?.summary??'',/只有兩次.*還不符合/);
require('node:assert/strict').match(checkMonitorRemedy(mr.A)?.summary??'',/指定一名監事/);
require('node:assert/strict').match(checkMonitorRemedy('一般協會監事過半數已雙掛號書面連署，但不確定召集人有沒有收到。還能請縣府指定監事召集嗎？')?.summary??'',/先確認實收日期/);
for (const q of [mr.E,'普通合作社監事會過半數書面連署已送達，到第十六天仍未開完，可指定誰？','一般協會會員大會已書面連署，召集人收到後第十六天仍沒開完，請縣府指定誰？'])require('node:assert/strict').equal(checkMonitorRemedy(q,mrC.stalledBoardContext),null,q);
