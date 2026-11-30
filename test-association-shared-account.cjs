const assert=require('node:assert/strict'),fs=require('node:fs');
const f=require('./association-shared-account.js');
const original='理事長同時是兩個協會的負責人，兩個協會可以共用同一個帳戶嗎，要報縣府嗎？';
for(const q of [
 original,
 '不是一個協會辦兩個活動，是兩個各自立案的社會團體。我們能共用一個銀行帳戶收會費嗎？可以共用收據號碼、由同個人保管、月底只分兩本帳、年底再各自報決算嗎？',
 '月底分開記帳就好嗎？兩個協會借用同一個戶頭收會費、印同一套收據行不行？',
 '報縣府就可共用同一帳戶嗎？是兩個不同的協會。',
 '本會已把會費匯到另一家協會的戶頭，能否借用這個帳戶一直收？',
]){
 const r=f(q);assert.ok(r,q);assert.match(r.summary,/各協會自己的名義/);
 assert.match(r.notes[0],/沒有明文.*沒有規定/);
 assert.match(r.notes[1],/年度決算/);
 assert.ok(r.refs.some(x=>x.source.includes('D0050097')));
}
assert.match(f('那已經混收了怎麼辦？',original).notes[2],/先停止新增混收/);
assert.match(f('本會已經把會費匯到另一家協會的戶頭，能否借用這個帳戶一直收？').notes[2],/先停止新增混收/);
for(const q of ['那已經混收了怎麼辦？','同一個協會的兩個活動可以用同一個帳戶嗎？','兩個合作社可以共用同一個銀行戶頭嗎？','兩個協會的理事長可以是同一個人嗎？','要開會員大會，請問通知提前幾天？','兩個社區發展協會可以共用同一個帳戶嗎？','兩個商業同業公會與協會可以共用帳戶嗎？'])assert.equal(f(q),null,q);
const html=fs.readFileSync('index.html','utf8');
assert.match(html,/association-shared-account\.js\?v=20261130-dues-offset/);
assert.ok(html.indexOf('const sharedAssociationAccount=') < html.indexOf('const feeReconciliation='));
assert.match(html,/heldSharedAssociationAccount=sharedAssociationAccountContext;sharedAssociationAccountContext=null/);

const cases=['我們是兩個各自立案的社會團體，同一個理事長。一邊的會費已經誤存另一邊帳戶，能不能月底直接互抵、用其中一個協會的收據、監事只看一份帳，還要通知補助機關嗎？','協會原本的會費存入另一個協會帳戶，兩個會有相同理事長，這筆能直接用另一家收據或月底相沖嗎？','補充兩個協會各自立案，理事長相同，不是分會。收的是會費，已經打到另一個團體，不能就叫對方開收據嗎？'];
for(const q of cases){const v=f(q);assert.ok(v,q);assert.equal(v.questionState.focus,'cross-association-shared-account');assert.match(v.notes[2],/不要月底抵銷/);assert.ok(v.refs[0].title);assert.ok(v.refs[0].source);}
assert.equal(f('換個問題，協會收到會費先付租金，可與支出相抵嗎？',original).duesRentOffset,true);
assert.equal(f('合作社把會費匯錯協會帳戶，能互抵嗎？',original),null);
const rent='我們社會團體協會會費剛好入帳，能不能先付場租差額再把剩下的會費存銀行？場地方的收據可以和會費收據合成一張嗎？';
for(const q of [rent,'場地費和會費的收據可以合併嗎？我們協會想付租金後再存差額。','不是合作社，是一般協會。收會費能先扣房租再存剩下的嗎？','我們是協會，會費已全額存入帳戶再付場地費，收據可以合成一張嗎？']) {
 const a=f(q);assert.ok(a?.duesRentOffset,q);assert.match(a.summary,/分開/);assert.match(a.steps[0][1],/不得收支坐抵/);
}
assert.match(f('那如果已把會費全額存入團體帳戶，還要分兩張收據嗎？',rent).summary,/已全額/);
for(const q of ['協會會費轉帳還需要開收據嗎？','合作社和協會可以先扣場租再存其餘會費嗎？','協會的縣府補助先扣場租再存會費可以嗎？','換一題，協會監事可以請辭嗎？']) assert.equal(f(q,rent),null,q);
