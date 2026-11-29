const {route}=require('./annual-finance-filing.js');
const assert=require('node:assert/strict');
const [a,ap,b,reset,c,cp]=["我們是屏東一般協會，不是商業公會。去年帳理事會整理好了，但大會因為場地延到六月。預算要不要先等大會才能動、去年帳誰先審，現在要不要先把書表送縣府？","那六月的大會通過以後，還需要再補送嗎？","五月底一定要送去年決算嗎？我們只是一般協會，不是工商公會，收支表已經做好，但會員大會還沒開，監事已看過，理監事聯席後能不能先送？","換一題，社會團體的會計年度從幾月到幾月？","我是商業同業公會，不是一般協會。去年的報告跟帳誰做、誰先審，要大會開完再送嗎，最慢什麼時候送？","不是預算，我說的是結算去年的帳。"];
const unknown="我們團體今年大會來不及，去年決算要先報備，還是等會員大會後再送？";
assert.match(route(a).summary,/再報|才報/);
assert.match(route(a).title,/一般協會/);
assert.match(route(ap,route(a).annualFinanceContext).summary,/追認後才報/);
assert.equal(route(ap),null);
assert.match(route(b).summary,/不是一律五月底/);
assert.equal(route(reset,route(b).annualFinanceContext),null);
assert.match(route(c).summary,/五月底前/);
assert.match(route(c).summary,/應先報/);
assert.match(route(cp,route(c).annualFinanceContext).title,/工商團體/);
assert.equal(route(cp),null);
const ambiguous=route(unknown);
assert.equal(ambiguous.choices.length,3);
for(const [i,k] of ['social','business','other'].entries()){
 const picked=route(ambiguous.choices[i].question,ambiguous.annualFinanceContext);
 assert.equal(picked.annualFinanceContext.org,k);
 assert.equal(picked.choices,undefined);
 assert.equal(route(ambiguous.choices[i].question),null);
}
for(const unrelated of ["監事會審核協會的決算沒通過，會員大會能照開嗎？","我們是商業同業公會，不是一般協會，會議紀錄最慢多久寄給會員？","一般協會大會否決今年預算，可以照舊支嗎？","一般協會還沒開大會，年度決算能先拿去申請縣府補助嗎？","信用合作社大會延後，去年決算何時送？","我們協會的年度決算大會沒有通過，最慢何時送？","工業公會會議通知要提前幾天？","一般協會要查會計年度幾月到幾月？"]) assert.equal(route(unrelated),null,unrelated);
const both=route('一般協會和商業同業公會大會延期，決算要不要先報？');
assert.equal(both.annualFinanceContext.org,'other');
