const assert=require('node:assert/strict'),fs=require('node:fs'),f=require('./association-revocation-winddown');
const q='協會被廢止立案了，原來的理監事還要負責什麼？';
const r=f(q);
assert.match(r.summary,/不要以原理監事身分自行用舊印/);
assert.equal(r.choices.length,3);
assert.match(r.steps.flat().join(' '),/第59條列為應解散事由/);
const yes=f('櫃檯確認協會解散登記:legal',r.associationRevocationContext);
assert.match(yes.steps.flat().join(' '),/民法第37條以董事清算為原則/);
const no=f('櫃檯確認協會解散登記:registered',r.associationRevocationContext);
assert.match(no.steps.flat().join(' '),/不能直接照搬社團法人向法院的登記程序/);
assert.match(f('補充，法院清算已終結，但帳冊和舊圖記還在家，能用嗎？',yes.associationRevocationContext).summary,/不能再以舊職務或舊圖記自行簽署、轉款/);
const fin=f('一般協會已完成清算，原來圖記還能不能用？');
assert.match(fin.title,/清算已終結/);
assert.equal(f('更正，清算還沒完成，圖記先保管嗎？',fin.associationRevocationContext).associationRevocationContext.finished,false);
assert.match(f('本協會被廢止許可，已向法院登記為社團法人，理事可以先拿走剩餘款嗎？').steps.flat().join(' '),/先了結現務、收取債權和清償債務/);
assert.match(f('社會團體解散已清算，原理事還可使用舊圖記處理未繳稅捐與協會捐款嗎？',r.associationRevocationContext).title,/協會解散後/);
for(const s of ['合作社被撤銷立案後，原理事能清算嗎？','協會理事會的決議被撤銷，圖記要繳回嗎？','協會會不會被廢止？原負責人應如何避免被廢止立案？','協會立案後怎麼開戶？','櫃檯確認協會解散登記:legal'])assert.equal(f(s),null,s);
const h=fs.readFileSync('index.html','utf8');assert.match(h,/association-revocation-winddown\.js\?v=20261130-revocation-stage/);assert.match(h,/associationRevocationContext=associationRevocation.associationRevocationContext/);

const uncertain='我們是社會團體，昨晚才收到撤銷立案通知但還沒確認生效，也不知道有沒有法院登記。理事長可以用舊章還會員會費、付欠款，再把補助先留著嗎？';
for(const t of [uncertain,'不清楚有沒有做法院法人登記的協會收到廢止許可，銀行帳冊要交給誰？','協會被廢止許可，登記狀況不曉得法院那邊有沒有，理事能否拿舊圖記去銀行？']){
 const ans=f(t);
 assert.equal(ans.associationRevocationContext.kind,'unknown',t);
 assert.equal(ans.choices.length,3);
 assert.match(ans.steps[0][1],/生效日/);
}
const up=f(uncertain);
assert.equal(f('補充，還沒做法院法人登記，只有縣府立案。',up.associationRevocationContext).associationRevocationContext.kind,'registered');
assert.equal(f('更正，我們已在法院登記為社團法人。',up.associationRevocationContext).associationRevocationContext.kind,'legal');
assert.equal(f('協會已經被撤銷立案，不是暫停活動。帳戶仍有款項，舊理事長還能用原印鑑付款嗎？我們還沒做法院法人登記。').associationRevocationContext.kind,'registered');
assert.match(f('社團已經清算完結了，不是剛被撤銷立案。現在才找到銀行一筆餘額、未付的廠商款、會員會費和剩下的補助，可以交給原理事長用舊章一併處理嗎？').title,/清算已終結/);
assert.equal(f('新題，合作社清算終結後原理事長還能動用帳戶嗎？',up.associationRevocationContext),null);

const inProgress='更正，不是清算終結，是現在還在清算，法院已經登記。還有廠商債務、補助款和存摺，舊章可以交給原理事長嗎？';
for(const t of [inProgress,'補充，法院那邊正在清算，還沒結束。原理事長可以保管帳冊嗎？','其實並非清算已結束，帳冊要先留嗎？','補充，如果清算完成，法院那邊還要核對哪些帳冊？']){
 const ans=f(t,fin.associationRevocationContext);
 assert.equal(ans.associationRevocationContext.finished,false,t);
 assert.doesNotMatch(ans.title,/清算已終結/,t);
}
assert.match(f(inProgress,yes.associationRevocationContext).title,/清算仍在進行/);
assert.equal(f('只有縣府立案的一般協會收到撤銷許可通知，還沒看生效時間。可以先用原理事長的章把合作廠商的尾款付掉嗎？').associationRevocationContext.kind,'registered');
assert.equal(f('一般協會沒有被撤銷許可，理事會某一決議被撤銷，印章要換嗎？'),null);
assert.match(f('先前被撤銷許可的協會，法院清算已終結，現在漏一筆存款怎麼辦？').title,/清算已終結/);
