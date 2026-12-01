'use strict';
const assert=require('node:assert/strict');
const route=require('./credit-cooperative-filing-timelines');
const j=x=>JSON.stringify(x);
for(const q of [
 '突然想到我們信用合作社要更動總社的地址，這跟社員大會驗收決算是同一個申報嗎，哪個機關收？',
 '信用合作社同一天改地址、做理監事改選、社員代表大會過了年度報表，又要補寄會議紀錄，可以只用一個月和同一套表報送嗎？',
 '不是一般合作社，是信合社，年度財報大會通過，還有要換總社營業地址，兩件都用同一個月嗎？']){
 const a=route(q);
 assert.match(a.title,/地址變更和年度書表備查要分開/);
 assert.match(j(a),/先經中央主管機關金融監督管理委員會/);
 assert.match(j(a),/承認後十五日內/);
 assert.match(j(a),/分別向主管機關及中央銀行報備/);
}
const finance=route('信合社年底關完帳，代表大會正式點頭，接下來十五天跟一個月哪個期限才對，要報給誰？');
assert.match(finance.title,/召集三個月.*承認後十五日/);
assert.match(j(finance),/營業年度終了後三個月內召集/);
const late=route('信用合作社營業年度已結束四個月，還沒開社員代表大會，說縣府知道就好、不用請主管機關准許延期，這樣可以嗎？');
assert.match(j(late),/有正當事由，須報請縣（市）政府或直轄市政府財政局核准/);
const addr=route('信用合作社的營業執照地址要換，不是換會議地點，要先找哪個機關？');
assert.match(addr.title,/營業執照與地址變更/);
assert.match(j(addr),/非營業管理部門/);
const pending=route('那年度報表只是討論，還沒表決承認，也開始算嗎？',addr.creditCoopFilingContext);
assert.match(pending.summary,/尚未正式承認，不會開始算/);
assert(!route('沒有會議也開始算嗎？',addr.creditCoopFilingContext));
for(const q of [
 '信用合作社好像有公布財報，社員能拿影本嗎？',
 '信用合作社如何更改存戶通訊地址？',
 '信合社的地址要怎麼改？',
 '一般合作社變更地址跟社員大會承認年度書類同時做，兩件事開始算一個月的日期相同嗎？',
 '我們不是信合社，是一般勞動合作社，社員大會上週正式通過年度財報，月底前還要書面報哪裡？',
 '那如果改問商業同業公會年度財報期限？',
 '換一題，年度報表尚未承認，期限怎麼算？']){
 assert.equal(route(q,addr.creditCoopFilingContext),null,q);
}
const html=require('node:fs').readFileSync(__dirname+'/index.html','utf8');
assert(html.includes('credit-cooperative-filing-timelines.js?v=20261202-credit-cooperative-timelines'));
assert(html.indexOf('window.verifiedCreditCoopFilingTimelines?.')<html.indexOf('window.verifiedCooperativeRegistryAccounts?.'));
console.log('credit cooperative filing timelines: annual acceptance, licensed address and ordinary negative controls');
