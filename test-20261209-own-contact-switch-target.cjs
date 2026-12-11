const test=require('node:test'),assert=require('node:assert/strict'),f=require('./association-own-contact-priority.js').explicitPrivateContactSplit;
test('前會員用口語查與改自己的資料，分開15與30日及書面延期',()=>{
 const d=f('我退會了但協會還留著本人的電話和地址，想查也想更正。兩種期限相同嗎、延長時有沒有要通知我、可不可以順便拿其他會員的電話？');
 assert.match(d?.summary??'',/15 日.*30 日.*不代表可順便拿其他會員/);
 assert.match(d.steps.flat().join(' '),/書面通知/);
 const b=f('咱以前是會員，現在退了，只想看看留的本人電話、順便把錯的改對，這兩件各多久能知道結果？',d.subjectAccessContext);
 assert.match(b?.summary??'',/15 日.*30 日/);
 const c=f('不是看其他會員，也不是只改不查，是一般協會留的我自己的舊電話，我要先查再申請改，會各等多久？');
 assert.match(c?.summary??'',/15 日.*30 日/);
});
test('換成另一個會員的聯絡資料，不搬用本人更正期限',()=>{
 const d=f('一般協會前會員要查自己的電話並更正錯誤，查詢和更正分別幾天內准駁？');
 for(const q of ['更正，不是我的電話，是另一個會員的電話；我自己也不是會員，協會是否一定要15天內交給我？','更正一下，我要的不是本人電話，是另一位會員留的電話，協會一定要在十五天內給我嗎？']){
  const a=f(q,d.subjectAccessContext);assert.match(a?.summary??'',/其他人的資料.*不適用.*協會不應提供/);assert.equal(a.subjectAccessContext,null);
 }
 assert.equal(f('我是合作社社員但不是本人，想看另一位社員的電話，不能按個資法嗎？'),null);
});
