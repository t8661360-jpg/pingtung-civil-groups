const test=require('node:test'), a=require('node:assert/strict'),{route}=require('./own-data-request.js');
const orig='一般協會會員想知道協會留的是他自己的住址還是舊電話，如果錯可以請改嗎？不是問全體名冊。';
const alter='一般協會裡留我的手機和郵寄地址，現在是錯的，我要查我本人的跟改掉，不是問名單，有哪個窗口？';
const spoken='一般協會我換了手機號碼，想請協會先告訴我我本人的電話存哪一支、能順便改到最新的嗎？';
const follow='那只更正手機，不查原本資料，要等多久？';
test('本人聯絡資料白話查改，依用途分兩期限',()=>{
 for(const q of [orig,alter,spoken]){
  const r=route(q);a.equal(r?.questionState.focus,'verified-own-contact-oral');
  a.match(r.steps.flat().join(' '),/15日內.*30日內/);a.match(r.summary,/不必查整份會員名冊/);
 }
});
test('追問只更正，不誤攔團體會址、政府資料、名冊、事故',()=>{
 const c=route(orig).subjectAccessContext;
 a.equal(route(follow,c)?.questionState.focus,'verified-own-contact-oral');
 a.match(route(follow,c).steps.flat().join(' '),/30日內/);a.doesNotMatch(route(follow,c).steps.flat().join(' '),/15日內/);
 for(const q of ['換個問題，我們協會會址搬去隔壁，能更正地址嗎？','請問一般協會整份會員名冊和會員電話能給私人群嗎？','普通合作社債權人查法定決算資料','協會已經把我的電話誤傳給陌生人，要通報嗎？','我們協會想向縣府申請更正縣府留存我的聯絡資料'])
 a.notEqual(route(q,c)?.questionState.focus,'verified-own-contact-oral',q);
});
