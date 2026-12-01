const assert=require('node:assert/strict');
const {cashRoute}=require('./association-liquidation-cash');
const all=a=>[a.summary,...a.steps.flat()].join('\n');
const open='協會解散的時候銀行裡還有錢，清算人是誰，剩下的錢要給誰？';
const start=cashRoute(open);
assert.equal(start.choices.length,2);
for(const [k,check] of [['yes',/於15日內向法院/],['no',/由原主管機關選任/]]){
 const a=cashRoute('櫃檯確認清算登記:'+k,start.associationLiquidationCashContext);
 assert.match(all(a),check);
 assert(!a.choices);
}
const correction=cashRoute('更正，不是未登記，我們有法院法人登記。會員大會決議解散、章程沒寫清算人、理事長不願接，還有指定用途捐款、廠商欠款和租約押金。誰出面、縣府跟法院誰先、能把扣掉廠商費的錢分給會員嗎？');
assert.match(correction.summary,/已辦法院法人/);
assert.match(all(correction),/於15日內向法院/);
assert.match(all(correction),/公益勸募條例第22條/);
assert.match(cashRoute('那這筆錢如果是活動補助剩下的，可以全捐給別的協會嗎？',correction.associationLiquidationCashContext).summary,/繳回原補助機關/);
const notReg=cashRoute('一般立案協會，不是社團法人，章程沒寫誰清算，大會也沒辦法開了。銀行還有存款、廠商費還沒付，裡面有縣府沒用完的補助，也有已付會費，要先還誰、誰去跑銀行？');
assert.match(notReg.summary,/大會開不成，不等於已依法解散/);
assert.match(all(notReg),/原主管機關選任/);
assert.match(all(notReg),/不會因解散自動退還/);
assert(!notReg.choices);
const different=cashRoute('我們的協會依法解散，沒有辦法院法人登記。銀行存款和債務怎麼查，章程指定地方自治團體，誰要先辦清算？');
assert.match(all(different),/章程若指定地方自治團體/);
assert(!different.choices);
for(const q of ['另問一件，不是協會，是普通合作社。決議解散、帳上有債、社員想先拿股金，剩餘財產可以照原來入股比例分嗎？','不是要解散，是換理事長。新舊存摺跟銀行印鑑誰要去換？','協會沒有解散，只是這次大會人不夠，會費要退嗎？','協會有法院法人登記，要解散，大會到底要多少票、用什麼分母算？','我們不是要解散協會，是關掉有領補助的據點，還沒用完怎麼結案？']) assert.equal(cashRoute(q,start.associationLiquidationCashContext),null,q);
console.log('清算款項路由及否定、接續、選項、相鄰情境通過');
