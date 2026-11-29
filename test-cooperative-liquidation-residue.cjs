const a=require('node:assert/strict');
const {route}=require('./cooperative-liquidation-residue.js');
const flat=r=>r.steps.flat().join(' ');
const both=[
'我們一般合作社打算解散，清算人剛上任，多久要發公告？已知道有一個債權人還要另外通知嗎？最後的清算報告幾天內要送？有剩餘財產能直接按股金分嗎？',
'要把合作社剩的財產按各自的股金分之前，清算人還沒公告但知道一位債權人，需要另外通知他嗎？從就任多久內公告、結束後報告要幾天內送？'
];
for(const q of both){
 const r=route(q);a.ok(r,q);
 for(const p of ['至少一個月提出異議','就任後15日內公告','已知債權人還要個別通知','終結後20日內','民法第44條','不是直接按出資或人頭分']) a.ok(flat(r).includes(p),q+' '+p);
}
const u=route('一般消費合作社已清償債務，章程沒寫、社員大會也沒有有效決議，剩下的普通財產歸誰？公益金能按股金分給社員嗎？');
a.match(u.summary,/住所所在地的地方自治團體/);
a.match(flat(u),/公益金.*解散後仍只用於法定用途/);
a.equal(u.choices,undefined);
const v=route('我們一般合作社正在清算，有一位應退股金的社員找不到。這筆可以直接併入剩餘財產嗎？找不到人還能做什麼？章程沒寫其他餘額歸誰，能直接分嗎？');
a.match(flat(v),/應退股金.*不能因聯絡不上.*第326、327條.*清償提存.*不等於符合/);
a.equal(v.choices.length,2);
a.match(flat(route(v.choices[1].question)),/你已說沒有章程規定，也沒有有效大會決議/);
const n=route('一般合作社先決議解散、後來才交給清算人。我想分清楚解散登記多久、清算人報到期限、就任後幾天公告以及終結時要幾天內報告？');
a.match(flat(n),/一個月內聲請登記.*就任後15日內另辦就任備查.*就任後15日內公告.*終結後20日內交報告/);
const f=route('一般合作社被命令解散，現在有公積金、公益金、政府補助買的設備、欠一筆應還社員的股金，還有一般餘款。大家投票說五種都按每人一份分，可不可以？如果章程已訂普通餘款捐所在地自治團體呢？');
for(const str of ['普通公積','優先捐贈合作事業發展基金','政府補助的固定資產','應退股金','不用大會臨時平分來取代章程']) a.ok(flat(f).includes(str),str);
a.doesNotMatch(flat(f),/決議解散：一個月內/);
for(const q of ['保險合作社清算有餘產嗎？','我們協會已清算，餘產歸誰？','一般合作社今年的結餘想按股金分，能不留公益金嗎？']) a.equal(route(q),null,q);
console.log('cooperative liquidation: notices, residue, restricted assets, share claims and special-law negatives passed');

const credit=route('信用合作社解散和一般合作社一樣嗎？結清後公益金及未退款股金可以一起分嗎？');
a.match(credit.summary,/不應把公益金與未退股金一起/);
a.match(flat(credit),/第28條.*金融監督管理委員會核准.*第35條/);
a.doesNotMatch(flat(credit),/美元|地方自治團體|第65條/);
a.match(flat(route('一般合作社當年提供非社員使用業務所提公積金，已解散能用來補社員應退股金嗎？')),/受限制的公積，不能自行挪去退股/);

const expanded='換個題目，現在是一般合作社，不是協會，社員大會已決議解散，法院那邊還沒開始。我們有合作社債權未收、合作社舊債、各社員股金、公積金、公益金、幾件設備、主管機關補助、待清償的租約、兩間分社及員工合約。可以先按社員出資比例分掉嗎？實際是誰清算、向誰報、各款項及合約先怎麼處理？';
const e=route(expanded);
a.match(flat(e),/一個月內聲請登記.*原則由理事充任.*就任後15日.*至少一個月提出異議.*不得少於15日.*分社.*終結後20日/);
const d=e.choices.map(x=>route(x.question));
a.match(flat(d[0]),/已有適用章程/);
a.match(flat(d[1]),/已有合法有效大會決議/);
a.match(flat(d[2]),/你已說沒有章程規定，也沒有有效大會決議/);
for(const c of d)a.equal(c.choices,undefined);
const next=route('那筆公益金不是協會收的，是合作社以前年度提的。它和各社員股金一樣嗎，章程沒寫剩餘分配時可以直接還給個人嗎？',e.cooperativeLiquidationContext);
a.match(next.summary,/不能拿來還給個人/);
a.equal(route('換個題目，一般合作社今年結餘，還沒有要解散，公益金可以分嗎？',e.cooperativeLiquidationContext),null);
const assert=require("node:assert/strict");
const testedRoute=require('./cooperative-liquidation-residue.js').route;
const sourceQs=["另一個是普通合作社，不是信用合作社。社員大會要解散，現場過半數但不到四分之三，還想通過清算人並將剩屋退給出資社員，這樣門檻、報登記、清債、剩餘怎麼分？","我們是普通合作社，不是信合社；社員大會已達四分之三出席，解散要多少同意？通過後要多久報登記，剩餘款可以按股金分嗎？","我們是信用合作社，社員大會想決議解散，股金及公益金可否分，哪個機關要先核准？","我們普通合作社沒有談解散，問社員退社股金要怎麼算，不是信用合作社。","普通合作社已依法解散，清償後有剩餘資產，章程和大會都沒說，該分給誰？","普通合作社社員大會沒到四分之三，能通過解散嗎？"];
assert.match(testedRoute(sourceQs[0]).title,/不到四分之三出席/);
assert.match(JSON.stringify(testedRoute(sourceQs[0])),/第57條.*一個月內.*第61條/);
assert.match(testedRoute(sourceQs[1]).summary,/四分之三以上出席.*三分之二以上同意/);
assert.match(testedRoute(sourceQs[2]).category,/信用合作社/);
assert.equal(testedRoute(sourceQs[3]),null);
assert.match(testedRoute(sourceQs[4]).category,/一般合作社/);
assert.match(testedRoute(sourceQs[5]).title,/不到四分之三出席/);
