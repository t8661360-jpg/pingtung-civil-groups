'use strict';
const test=require('node:test'),a=require('node:assert/strict');
const route=require('./association-ordinary-annual-accounts.js').colloquialAnnualMinutes;
test('明確只問大會紀錄，不被否定的決算吸走',()=>{
 const r=route('補充，我說的是大會那份紀錄，不是來問決算表的填報日期。一般協會已正式散會，要幾天送？');
 a.match(r.summary,/實際閉會後 30 日/);a.doesNotMatch(JSON.stringify(r.steps),/決算/);
});
test('保留尚未審決算，不能推論成已通過漏送',()=>{
 const r=route('另開一題：一般協會，不是理事會，也不是要問怎麼填帳。去年決算還沒審；我們會員大會已正式散會，但紀錄還沒送。決算算過了嗎、紀錄要送嗎、幾天內、去年決算可不可以補審、紀錄能不能等補審後再一起送？');
 a.match(r.summary,/不能寫成已通過/);a.match(r.summary,/不必等到補審/);a.match(JSON.stringify(r.steps),/先送監事會/);
});
test('十分鐘休息未起算，真的宣布散會則須另報紀錄',()=>{
 const r=route('我們一般協會昨天會員大會開到一半，主席說休息十分鐘，大家還要回來，不是散會。紀錄送縣府的期限現在開始算了嗎？另外去年的決算還沒表決，能不能寫成通過？');
 a.match(r.summary,/尚未起算/);a.match(r.summary,/不能寫成已通過/);
 const c=route('普通協會會員大會，主席後來正式宣布散會，去年的決算那案只報告沒有投票。紀錄幾天內送縣府？可以下次會再審決算嗎？');
 a.match(c.summary,/實際閉會後 30 日/);a.doesNotMatch(c.summary,/尚未起算/);
});
test('同場更正可略稱協會，但換題和其他團體不插手',()=>{
 const first=route('一般協會這場會員大會已散會，去年決算沒表決。紀錄幾天報？');
 const q='只改一個條件：同一個協會的會員大會，主席只是宣布暫停，大家還要回來繼續開，不是散會。原本的紀錄報備期限開始了嗎？';
 a.match(route(q,first.annualAccountsContext).summary,/尚未起算/);a.equal(route(q),null);
 a.equal(route('一般協會會員大會已確實閉會、決算已正式通過，只是紀錄漏送，多久送？'),null);
 a.equal(route('普通合作社社員大會已散會，決算還沒審，紀錄幾天報？'),null);
 a.equal(route('一般協會會員大會已散會，決算沒表決，紀錄幾天送？另外改章程幾票？'),null);
});
