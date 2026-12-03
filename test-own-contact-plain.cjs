const a=require('node:assert/strict'),{route:r}=require('./own-data-request.js');
const op=(s,p)=>r(s,p),cases=[
 '換題，我只想查我自己的電話，協會保存的，多久會回？',
 '我只是想問協會存的我自己的電話是什麼，可以走什麼方式查，多久會回？',
 '更正，不是要改資料，只想查自己的電話，不要看別人的。受理後多久會答覆？',
 '更正，我現在只要申請查自己的電話，沒有要看別人的，多久應答覆？'
];
let last=null;
for(const q of cases) {
 const x=op(q,last);a.match(x?.summary,/15 日內作成准駁/,q);a.doesNotMatch(x.summary,/30 日/);last=x.subjectAccessContext;
}
a.match(op('那改成申請更正自己的電話，記錯的那筆，團體有幾天回覆？',last)?.summary,/30 日/);
a.equal(op('我們協會確定已誤寄電話給外人，我們怎麼處理？',last),null);
a.equal(op('換題，我要查全體會員的聯絡方式，可以嗎？',last),null);
a.equal(op('一般協會，我不想查自己的電話，是全體資料對外公告。',last),null);
