const a=require('node:assert/strict');
const {explicitPrivateContactSplit:f}=require('./association-own-contact-priority.js');
const c=f('不是要改電話，也不是要全會員名單。一般協會保有我的資料，我只要我那份影印本，找哪個窗口多久有准駁？');
a.match(c.summary,/15 日/);a.doesNotMatch(c.summary,/30 日/);
const m=f('我想跟一般協會拿我自己的入會資料影本，也想通知協會把我的地址改掉，再看上次會員大會紀錄。多久要回、是都一樣嗎、不能提供別人資料怎麼辦？');
a.match(m.summary,/15 日.*30 日.*會議紀錄/);
const x=f('更正，地址沒有錯，請不要改，其他不變。',m.subjectAccessContext);
a.match(x.summary,/不再辦.*15 日.*會議紀錄/);a.doesNotMatch(x.summary,/30 日/);
a.equal(f('換個問題，合作社的會計報告幾時報？',m.subjectAccessContext),null);
