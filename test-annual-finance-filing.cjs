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

const currentClose=route('我們是屏東商業同業公會，年度決算只填社會團體的四張、沒有現金表就夠嗎？由誰先審、何時報備？');
assert.equal(currentClose.annualFinanceContext.stage,'closing');
assert.match(currentClose.summary,/年度終了後三個月內.*監事會.*五月底前.*應先報/);
assert.match(JSON.stringify(currentClose.steps),/現金出納表或現金流量表（擇一）.*資產負債表.*財產清冊.*基金收支表/);
for(const q of ['工業同業公會的年度決算現金流量表可取代現金出納表嗎？','商業同業公會年度決算幾張表，現金表和基金收支表都要嗎？']){
 const cur=route(q);
 assert.match(JSON.stringify(cur),/工商團體.*現金出納表或現金流量表（擇一）/);
}
const withBudget=route('更正，我問的是工業同業公會下一個年度的預算，不是去年決算。理事會何時編、監事是否要審、哪場會通過、哪時送，如果大會來不及先報還是事後再報？',currentClose.annualFinanceContext);
assert.equal(withBudget.annualFinanceContext.stage,'budget');
assert.match(withBudget.summary,/年度開始前二個月.*監事會.*年度開始前報.*應先報.*追認/);
assert.doesNotMatch(JSON.stringify(withBudget),/五月底前|年度終了後三個月/);
assert.match(JSON.stringify(route('我是商業同業公會，年度預算和決算各要何時報備？')),/五月底前.*年度開始前二個月/);
for(const q of ['一般協會的年度決算現金流量表是必備嗎？','普通合作社社員大會的年度決算現金表怎麼做？','工業同業公會的房屋出售、預算和補助何時送？'])assert.equal(route(q),null,q);
{
 const run=require('./annual-finance-filing').coopClosing,a=require('node:assert/strict');
 const first=run('我們普通合作社去年決算還沒開年度社員大會，理事會昨天才把報表交監事，今天後七天要開；書面通知和監事審核是不是兩回事？能當天看完就過嗎？');
 a.equal(first.coopDeadlinePriority,true);
 a.match(first.summary,/通知.*十日.*不足十天.*當天/);
 a.match(JSON.stringify(first.steps),/約 8 天.*少於十天/);
 const six=run('不是臨時大會，是普通合作社今年的例行社員大會，開會只有六天，今天才送全年財報給監事，會後是一個月送書表嗎？');
 a.equal(six.coopDeadlinePriority,true);a.match(six.summary,/不足十天/);
 a.match(run('普通合作社上週社員大會確實承認年度結算，沒有改選；送書表一個月內是從監事簽，還是社員大會那天？').summary,/已正式承認.*承認後一個月.*不從監事/);
 a.match(run('更正，不是協會，是一般合作社。這場是專門召集的臨時社員大會，年度書表昨天剛給監事，會前十天是不是同樣要等？').summary,/確實依法召集.*十日前.*例外/);
 a.equal(run('不是普通合作社，是信用合作社；董事會已簽去年決算，會後一個月送嗎？'),null);
}
