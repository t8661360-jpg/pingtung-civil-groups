'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),{route:r}=require('./record-access-role-guard.js');
const changed='更正這筆債務已清償，現在我既不是普通合作社債權人也不是社員，只是一般民眾。還有同樣的查閱權嗎？';
const missing='我想查普通合作社的社員大會紀錄和資產負債表，但還不確定對方現在是不是仍欠我貨款，也沒有社員身分，要先確認什麼？';
test('已清償且非社員不保留原查閱權',()=>{
 a.match(r(changed).summary,/不能僅因曾有債權/);
 a.equal(r('普通合作社款項尚未清償，我不是社員，可以查財報嗎？')?.title?.includes('目前不是社員或債權人')??false,false);
});
test('有債權可查法定書類，不等於寄出全社銀行資料',()=>{
 const x=r('普通合作社欠我款，是可提出證明的債權人，我要到場查閱社員大會紀錄和年度資產負債表，也可要求把全社銀行對帳單和別人的私人帳號寄來嗎？');
 a.match(x.summary,/可證明仍是合作社的債權人.*可以向合作社查閱/);
 a.match(JSON.stringify(x.steps),/不等於可以要求把所有銀行對帳單.*私人帳號原樣寄/);
});
test('資格未定只問債權，安全索引承接，不接受無上下文選擇',()=>{
 const x=r(missing),p=x.recordAccessRoleContext;
 a.match(x.summary,/確認此社目前是否仍欠你款項/);
 a.equal(x.choices.length,2);
 a.equal(r(x.choices[0].question,null),null);
 a.match(r(x.choices[0].question,p).summary,/仍是合作社的債權人/);
 a.match(r(x.choices[1].question,p).summary,/不能僅因曾有債權/);
 a.equal(r('換一題，一般協會會員大會要多久通知？',p),null);
});
test('信用合作社或跨團體不適用狹義分支',()=>{
 a.equal(r('信用合作社欠我款且已清償，我不是社員，能拿完整銀行對帳單嗎？'),null);
});
