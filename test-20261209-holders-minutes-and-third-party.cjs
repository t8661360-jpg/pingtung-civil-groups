const test=require('node:test'),a=require('node:assert/strict'),r=require('./association-own-contact-priority').explicitPrivateContactSplit;
test('former member correction and a government-held public record use separate holders and clocks',()=>{
 const q='我已退出協會，協會上面的我本人電話是錯的，我要更正；另外縣政府自己保管的協會會員大會會議紀錄，我要申請閱覽。兩件各寄給誰、何時處理？';
 const z=r(q);a.match(z?.summary??'',/更正本人.*30 日.*縣府.*15 日/);a.match(JSON.stringify(z.steps),/協會更正.*隱私/);
 const x=r('縣政府自己保管的協會會員大會會議紀錄，我不是這個協會的會員，能申請閱覽嗎？多久？');
 a.match(x?.summary??'',/縣府.*15 日/);a.match(JSON.stringify(x.steps),/符合法定申請資格.*分離/);
 a.equal(r('協會的會員大會會議紀錄，如果縣府沒收到，可以直接向縣政府要嗎？'),null);
});
test('uncertain holder choices preserve the same data right; third-party copy not treated as removal',()=>{
 const x=r('我想複製自己的聯絡資料，但不清楚現在是哪裡保管，是協會還是縣政府。要跟誰申請？');
 a.match(x?.summary??'',/收|受理後 15 日/);a.equal(x?.choices?.length,2);
 for(const {question} of x.choices){a.equal(r(question),null);const n=r(question,x.subjectAccessContext);a.match(n?.summary??'',/本人聯絡資料影本.*15 日/);}
 const y=r('我不是當事人，已退會，想調協會全部現任會員的手機號碼影本，我有權直接和協會要嗎？');
 a.match(y?.summary??'',/不能只憑曾經是會員.*你不是這些資料的當事人/);
 a.equal(r('不是要拿名冊，我要查我自己在普通合作社的社員資料。'),null);
});
