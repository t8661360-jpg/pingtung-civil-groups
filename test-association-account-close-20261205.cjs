const t=require('node:test'),a=require('node:assert/strict'),f=require('./association-account-close.js');
t('ordinary association account closure does not become dissolution',()=>{
 for(const question of ['一般協會還在運作，要關掉一個銀行帳戶，並非解散。理事長已交接，先核對哪些東西？','我們協會沒有要收掉，只是舊的銀行收款戶不用了，還有餘額。要去銀行結清，先準備什麼？','更正不是協會解散，是單純把舊郵局戶頭結清，負責人換過。郵局要問哪些資料？']){
  const x=f(question);a.match(x.title,/不等於協會解散/);a.match(JSON.stringify(x.steps),/現任有權代表.*各家不一樣/);
 }
});
t('guard active grants and preserve institution context, but do not request private identifiers',()=>{
 const q='一般協會不解散，原銀行戶頭目前還有沒核銷完的補助，想結清把餘額轉另一個團體戶頭。要不要先問補助承辦，原帳簿要留著嗎，負責人簽章怎處理？';
 const x=f(q);a.match(JSON.stringify(x.steps),/不先移款或關原戶.*至少保存十年/);
 const n=f('補充目前不知道是銀行還是郵局、也不知道補助是否結清。哪些事能先做，還要先查哪一個？',x.accountCloseState);
 a.equal(n.accountCloseState.institution,'');a.match(JSON.stringify(n.steps),/不要貼帳號/);
 for(const other of ['普通協會已由會員大會依法議決解散，如何結清銀行帳戶？','合作社要結清銀行帳戶，能不能用協會表？','一般協會常年會費如何寫？','一般協會是前任的個人帳戶，打算銷戶。'])a.equal(f(other,x.accountCloseState),null);
});
