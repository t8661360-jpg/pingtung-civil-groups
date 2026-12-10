const {test}=require('node:test'),a=require('node:assert/strict');
const f=require('./own-data-request').retentionErasure;
test('明確刪除只開30日時計',()=>{
 const x=f('我已退出一般協會，用於會員活動聯繫的我的個人電話，會方已確認原用途消失、無留存必要。我請求刪除，協會幾天內要決定？');
 a.match(x.summary,/30日內.*再延30日/);a.doesNotMatch(x.summary,/15日/);
});
test('口語同義與已消失用途',()=>{
 for(const q of ['我退會之後，他們辦活動也結束了，留我手機號碼沒有必要。我想請協會把它刪掉，他們幾天內要給我一個准不准的結果？','不是要查別人的資料，我是要一般協會刪除我的舊電話。蒐集目的已消失，它還可不可以用？必要時要多處理幾天、要不要書面通知？']){
  const x=f(q);a.match(x.summary,/30日.*書面/);a.match(x.steps[0][1],/刪除、停止處理或利用/);
 }
});
test('混問雙時鐘及期限更正',()=>{
 const x=f('我退一般協會，想一併拿自己個資的複製本、刪除已無活動聯繫用途的個人電話，但仍有法定保存必要的年費會計憑證。三項分別怎麼處理？副本及刪除請求多久准駁？');
 a.match(x.summary,/15日[\s\S]*30日/);a.match(x.steps[1][1],/至少保存十年/);
 const y=f('更正，會計憑證原本應保存的期限已經屆滿，也不是永久或未結事項，其他同前。電話及需保留的資料要如何區分？',x.subjectAccessContext);
 a.match(y.summary,/15日[\s\S]*30日/);a.match(y.steps[1][1],/監事會點驗/);
});
test('換題副本不沿用刪除；事故團體反例',()=>{
 const x=f('換題，我只請求自己的複製本，不要求刪除。十五天是要寄出副本還是做准駁，必要時可再幾天？',{retentionErasure:true,accounting:true,remove:true});
 a.match(x.summary,/15日.*准駁.*再延最多15日/);a.doesNotMatch(x.summary,/30日/);
 for(const q of ['信用合作社我的電話蒐集目的消失要刪除嗎？','一般協會我的電話外洩，我要查或刪除','我想查整份名冊中的會員電話'])a.equal(f(q),null);
});
