const test=require('node:test'),a=require('node:assert/strict'),{unpaidCancellation:f}=require('./grant-project-closeout.js');
const first='我們是一般協會，縣府補助的活動取消了，款項還沒撥。補助要退還嗎，原計畫和核銷怎麼辦？';
const follow='補充，剛剛說沒撥是不對的，款已經入協會帳戶，但還沒動用。能留到明年再花、可拿來補另外一場活動嗎、應該聯絡哪個單位辦撤案或繳回？';
test('paid correction replaces the same grant unpaid status',()=>{
 const prev=f(first);a.match(prev?.title??'',/沒有已收款/);
 const now=f(follow,prev.unpaidCancellationContext);a.match(now?.title??'',/已入帳/);
 a.match(now.summary,/全|到帳且尚未動用.*不是沒有款可退/);
 a.match(JSON.stringify(now.steps),/依原機關通知按實際已收款.*確認金額.*不要把這筆留到明年/s);
 a.equal(now.unpaidCancellationContext.unpaidCancellation,false);
});
test('explicit current stop and receipt do not require a previous message',()=>{
 const result=f('我們一般協會縣府補助活動停辦，補助已到帳還沒使用，要辦繳回還是可以留到明年？');
 a.match(result?.summary??'',/先停止動支/);
});
test('unpaid, hypothetical, and mixed-agency facts do not pass the explicit receipt fork',()=>{
 for(const q of [first,'補充，如果補助已入帳，到時候可以留到明年嗎？','換個問題，另外一筆補助已入帳，想辦撤案。','更正，縣府尚未撥，公所的補助已打進來，可否撤案？','補充，並非款已到帳，我們這筆仍沒撥，能留到明年嗎？']){
  a.doesNotMatch(f(q,f(first).unpaidCancellationContext)?.title??'',/補助已入帳：停辦後/);
 }
});
