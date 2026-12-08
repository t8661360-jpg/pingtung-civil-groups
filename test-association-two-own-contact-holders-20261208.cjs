const {test}=require('node:test'),a=require('node:assert/strict');
const {explicitPrivateContactSplit:f}=require('./association-own-contact-priority.js');
const ask='一般協會保存我的舊住址，縣府收到一份舊住址；兩邊都要查、兩邊都要改。多久才會答覆？';
const oral='我自己的電話，協會留了一筆，縣府也收到一筆，兩邊都要看，也要改。去找誰、幾天內答？';
test('both actual holders apply 15 and 30 day timelines independently',()=>{
 for (const q of [ask,oral]) {
  const r=f(q);
  a.equal(r.questionState.focus,'dual-holder-own-contact');
  a.match(r.summary,/縣府承辦機關.*15 日.*30 日.*各自起算/);
  a.match(JSON.stringify(r.steps),/再延 15 日.*書面.*再延 30 日.*書面/);
 }
 const r=f('更正，兩邊只查，不改。',f(ask).subjectAccessContext);
 a.match(r.summary,/15 日/);
 a.doesNotMatch(JSON.stringify(r),/30 日/);
});
test('requires own data, known holders and same two requests; no broad release or new-topic carry',()=>{
 const check=q=>a.notEqual(f(q)?.questionState?.focus,'dual-holder-own-contact');
 check(ask.replace('縣府收到一份','不確定縣府有沒有收到'));
 check(ask.replace('我的舊住址','其他會員的住址'));
 check(ask.replace('兩邊都要查、兩邊都要改','縣府只查，協會只改'));
 check('更正，兩邊只查，不改。');
 a.equal(f('另問會員大會代理',f(ask).subjectAccessContext),null);
});
