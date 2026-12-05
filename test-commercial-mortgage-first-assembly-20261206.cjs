const {test}=require('node:test'),a=require('node:assert/strict'),{commercialPropertyMortgage:r}=require('./property-security-triage.js');
test('同業公會及縣市商業會設定抵押都不是特殊購置',()=>{
 const qs=['屏東縣商業同業公會想把自己會館設定抵押，可以先辦再請會員代表大會追認嗎？','屏東縣商業會有自己的會館，先壓給銀行再請會員點頭，可以嗎？','不是要買新的會館，是拿我們商業同業公會已經有的會館去抵押借錢，大會可以只授權聯席嗎？','屏東縣商業同業公會，確定是把現有會館設定抵押，是否可以先做？我們還不確定大會是不是有開過。'];
 for(const q of qs){const v=r(q);a.match(v?.summary??'',/^不能先抵押再追認/);a.match(v.summary,/先經本團體會員（代表）大會.*備查/);a.doesNotMatch(JSON.stringify(v),/社會團體財務處理辦法|人民團體法第27條/);}
 const ctx=r(qs[0]).propertySecurityContext;
 const buy=r('更正，是本會確有特殊需要購置會館，大會已授權、聯席通過，可以辦了嗎？',ctx);
 a.match(buy?.summary??'',/已有效授權、理監事聯席也合法通過.*追認.*備查/);
 const borrow=r('更正，只是借用隔壁公會的會館一天開會，不是拿本會會館抵押。',ctx);
 a.match(borrow?.summary??'',/不適用第16條/);
 const cross=r('商業同業公會想買會館，縣商業會要把自己房產抵押，能用同一個先授權聯席、事後追認嗎？');
 a.deepEqual(cross?.steps.map(x=>x[0]),['設定抵押｜先通過再處理','購置｜特殊需要才可走授權程序','兩個團體的決議不能互用']);
 const simple=r('商業同業公會只把外部場地借來開一天會，不是買、賣、轉讓或抵押自己的會館，財務處理辦法第16條適用嗎？');
 a.match(simple?.summary??'',/不適用第16條/);
 for(const q of ['一般協會要拿會館設定抵押，先做後報大會嗎？','工業同業公會要拿會館設定抵押，先做後報大會嗎？','屏東縣商業同業公會先出售會館，應到60人出席40人同意27票，可以先辦嗎？','屏東縣商業會直接會員資格怎麼看？','屏東縣商業同業公會拿個人名下房子抵押，可以只由大會通過嗎？','屏東縣商業同業公會買會館，投票和出席加起來可以嗎？','換題：一般協會會員大會同一人兩張委託？'])a.equal(r(q,ctx),null,q);
});
