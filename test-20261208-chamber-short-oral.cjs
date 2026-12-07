const {test}=require('node:test');
const assert=require('node:assert/strict');
const {route}=require('./commercial-chamber-join.js');
const text=q=>{const a=route(q);assert.ok(a,q);return JSON.stringify(a)};
const cases=[["A","屏東的商業同業公會可以不加商會嗎？如果不加會怎樣？"],["B","我們講的是公會本身，不是會員公司。公會不進商會，是商會自己開罰、縣府處理，還是有通知期限？哪一條？"],["C","同一縣，甲是同業公會自己不加商會，乙是公司不入相符的同業公會。都已符合入會條件，分別要加誰、各誰通知、各有哪些期限、能不能直接用公司罰則罰甲？"],["D","換題，甲是屏東一家已開業的合法登記公司，當地確認沒有這一行的同業公會，乙是縣內的商業同業公會。甲乙各要加誰、甲多久、乙不加經誰通知及限期多久、甲是否可被直接罰、若只改甲尚未開業時起算會不會改？"]];
for (const [id,q] of cases.slice(0,2)) test('商會口語單題 '+id,()=>{
 const a=text(q);
 assert.match(a,/第63條第2項/);
 assert.match(a,/報請主管機關/);
 assert.match(a,/三個月/);
});
test('商會混合題維持兩個主體',()=>{
 const a=text(cases[2][1]);
 assert.match(a,/一個月內加入所在地的相符同業公會/);
 assert.match(a,/公會本身加入縣/);
 assert.match(a,/第63條第1項/);
 assert.match(a,/第63條第2項/);
});
test('反序主體與假設狀態分開',()=>{
 const a=text(cases[3][1]);
 assert.match(a,/甲既已依法登記並實際開業/);
 assert.match(a,/甲的一個月尚未起算/);
 assert.match(a,/乙是縣內商業同業公會/);
});
test('不把查名錄或工會帶進這條規則',()=>{
 for(const q of ['屏東商業同業公會想問商會的電話','我們是工會，要不要加商會？','商會是什麼？'])
  assert.equal(route(q),null,q);
});

test('別的商會與不確定有無公會保持各自分支',()=>{
 assert.match(text('屏東的商業同業公會可以加入日本商會嗎？'),/商會的正式全名/);
 assert.doesNotMatch(text('屏東的商業同業公會可以加入日本商會嗎？'),/第63條/);
 const a=text('這家公司不確定縣內有沒有同業公會，要加入哪個團體？');
 assert.match(a,/有相符的商業同業公會，就加入該公會/);
 assert.match(a,/確實沒有，才直接加入/);
});
