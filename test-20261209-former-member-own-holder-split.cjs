'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const r=require('./association-own-contact-priority').explicitPrivateContactSplit;
const q=[
'我已不是一般協會的會員了，只想向協會取得自己先前會員資料的副本，會方決定是否提供要幾天？',
'我退會了，自己的電話資料想跟本來那間協會要一份，不是要別人整本名冊。它有多久可以回？',
'不是叫縣府給會員名單，是我以前加入的協會那邊，我本人要一份我的舊地址資料，准不准要多久決定？',
'我已退一般協會。我要向協會取自己的會員資料副本、更正還留著的舊住址；另向縣府申請它持有的協會大會紀錄，不要其他人的電話或身分證號。這三件多久、找誰？'
];
for (let i=0;i<3;i++)test('former member own copy '+i,()=>{let x=r(q[i]);a.match(x.summary,/向原協會.*副本.*15 日/);a.doesNotMatch(x.summary,/縣府|30 日/);});
test('three requests and cancel only the association copy',()=>{let x=r(q[3]);a.match(x.summary,/原協會.*副本.*15 日.*30 日.*縣府.*15 日/);a.match(JSON.stringify(x.steps),/遮蔽/);let y=r('更正，只改第一件，現在不要副本，只要向協會更正我的地址；縣府那份仍只要會議紀錄，不要其他會員資料。',x.subjectAccessContext);a.match(y.summary,/30 日.*縣府.*15 日/);a.doesNotMatch(y.summary,/副本/);});
test('do not route other people or unrelated bodies as former-member own data',()=>{let prior=r(q[3]).subjectAccessContext;for(const q of ['我退會了，想向協會拿全部會員手機號碼名冊，能直接要副本嗎？','更正，不是我本人的，是其他會員的電話，我想拿副本。','我以前加入的是普通合作社，我本人要一份我的舊地址資料。','我退會了，不確定資料誰持有，我的地址想拿一份。'])a.notEqual(r(q,prior)?.subjectAccessContext?.kind,'former-member-own');});
test('同時更正本人與向縣府取紀錄，否定及只更正第一件不共用期限',()=>{
 const x=r('我退會了，要原協會更正我電話；還要向確實持有的縣府申請協會上次大會紀錄，不要別人的電話。兩單各找誰、各多久？');
 a.match(x?.summary??'',/更正.*原協會.*30 日.*縣府.*15 日/);
 const y=r('只更正第一件，我不是要改電話了，是想向原社會團體拿我自己地址的複製本。第二件縣府持有紀錄及遮蔽個資不變，兩件現在怎算？',x.subjectAccessContext);
 a.match(y?.summary??'',/原協會.*副本.*15 日.*縣府.*15 日/);a.doesNotMatch(y.summary,/30 日/);
 const z=r('不是調閱也不是拿影本，我已退會，要更正原協會保留的本人電話；原協會收到正式請求後，是十五天還是三十天內決定？');
 a.match(z?.summary??'',/30 日/);a.doesNotMatch(z.summary,/15 日/);
 const no=r('只更正，縣府確實沒有那份紀錄，不再向縣府申請；我還想拿自己的地址複製本。',x.subjectAccessContext);
 a.match(no?.summary??'',/原協會.*15 日/);a.doesNotMatch(no.summary,/縣府/);
});
