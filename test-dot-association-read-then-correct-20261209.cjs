const {test}=require('node:test'),a=require('node:assert/strict');
const f=require('./association-own-contact-priority').explicitPrivateContactSplit;
test('不把否定要整份名單混成會員資格，先查再改各起算',()=>{
 const r=f('換個問題，正式會員不是要整團的名單，我只想看自己留下的電話，多久有回覆？如果日後確認抄錯再申請更正又怎麼算？');
 a.match(r?.summary??'',/團體或機關.*受理後 15 日.*更正申請受理後另算 30 日/);
 const named=f('我只想先查我自己的手機，多久答覆？一般協會那邊如果以後發現寫錯才要改正，期限又如何？');
 a.match(named?.summary??'',/保有該筆資料的協會.*15 日.*30 日/);
});
test('不替他人、不同機關或無明確對象猜同一套',()=>{
 for(const q of ['我要拿其他會員電話，如果日後抄錯再更正，幾天？','我是正式會員，想看自己的電話，若寫錯再更正要多久？','我向縣府要完整的簽到並請更正協會手機，多久？','我是普通合作社社員，還要查股金跟自己手機，若有誤再更正要幾天？'])
 a.doesNotMatch(f(q)?.title??'',/查閱和更正分開計時/,q);
});
test('先查自己的資料後改成他人，明示沒有授權，停止沿用',()=>{
 const k=f('我只想先查我自己的手機，多久答覆？一般協會那邊如果以後發現寫錯才要改正，期限又如何？');
 const x=f('更正，不是我本人的電話，是另一位會員的電話，我沒有他的授權，可以現在給我嗎？',k.subjectAccessContext);
 a.match(x?.summary??'',/另一位會員的電話.*不能沿用.*沒有合法依據.*不應/);
 a.equal(x.subjectAccessContext,null);
});
