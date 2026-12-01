'use strict';
const assert=require('node:assert/strict');
const {route}=require('./election-ballot-sequence');
const cases=[
 ['我們是一般協會選三個理事，最後一席同票，有一張把同一個人寫了兩次，有一張在一個名字那邊塗改，剩下兩格都很清楚。要先怎麼算再決定誰上？','asso',['只計一票','其餘清楚的格子','抽籤']],
 ['一般協會改選，最後一席得票相同，別急著抽，有一票寫了同一人兩次，另一票有一格看不清楚。','asso',['只計一票','其餘清楚的格子','抽籤']],
 ['我們協會改選不是罷免：有人認定一張全白票算出席、紙本票有人用鉛筆、兩個會員同名有人加註區分、最後一席同票、其中一個人也同時選上監事且不在場，該怎麼算？','asso',['簽到或報到','紙本電腦劃卡','姓名下加註','得票較高者']],
 ['不是協會，是合作社。社員代表大會選理監事有人兼得兩個職務、分別同票、兩個人同名、圈錯一格、最後一席同票、候補說先不遞補、想把票拆開查，哪些要按合作社自己的辦法？','coop',['主席與監票員會商','按','得票較高者','原候補本人','分別包封']],
 ['換題：屏東一般協會改選選三席，民眾寫了四人、另一張同一人填兩次、再一張部分模糊、監票與主席認定打成平手；最後一席兩人同票、其中一位同時當選監事沒到場、候補用書面放棄、會後想拆封重算、有異議但不知公告日期、章程寫只看票多。請依先後順序列出怎麼處理，不是問整場改選要不要重來。','asso',['整張無效','只計一票','該選舉票應為有效','不會取代同票抽籤','不保留候補身分','不要自行拆票袋','不等網頁公告日']],
 ['普通合作社選舉用限制連記法，在同一張選票同一人圈兩次，光這樣有效嗎？','coop',['且連記人數沒超過名額','一票']],
 ['普通合作社社員大會選理事，有一格塗改認定有爭議，出席者與未出席者要幾天內異議？','coop',['當場向主席','會後三日內','書面向主管機關']]
];
for(const [q,kind,need] of cases){
 const a=route(q);assert.equal(a?.ballotSequenceContext.group,kind==='coop'?'coop':'assoc',q);
 const s=JSON.stringify(a);
 for(const n of need)assert.ok(s.includes(n),q+' missing '+n);
 const re=kind==='coop'?/D0050093/:/D0050022/;assert.doesNotMatch(s,re);
}
const context=route(cases[0][0]).ballotSequenceContext;
assert.match(route('那不是整張都寫錯，主席和監票員覺得塗改那格一半同意一半不同意，其他兩格還能算嗎？',context).summary,/正反同票.*有效/);
const ask=route('改選時一格塗改，最後同票，有兩個人同名，票袋能拆開重算嗎？');
assert.equal(ask.choices.length,2);
for(const c of ask.choices)assert.match(JSON.stringify(route(c.question,ask.ballotSequenceContext)),/姓名下加註.*同一職位同票.*不要自行拆票袋/);
for(const q of ['有勞工公會改選選票塗改、同票','農會改選一張票塗改票數相同','沒有選票問題，是理事會互選理事長票數相同','我們協會會員大會票數過半能修章嗎','換題：一般協會會員大會要提前幾天通知','一般協會拿選票要幾個人出席才可以開始改選','理事會沒開成，預算可以先報縣府嗎'])assert.equal(route(q,context),null,q);
console.log('ballot sequence and branch isolation passed');
