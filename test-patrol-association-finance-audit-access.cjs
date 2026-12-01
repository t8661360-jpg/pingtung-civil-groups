const a=require('node:assert/strict'),r=require('./association-record-disclosure.js').financeAuditAccess;
const x=r('普通協會會員要查今年餐費，能不能先拿收支報表、監事查核意見和付款收據影本？我不是監事，也不打算上網公開。');
a.match(x.summary,/普通會員查閱不等於/);
a.match(JSON.stringify(x.steps),/不刪原件/);
const q='一般協會的會員和監事都問，想看財報、補助原始憑證和銀行帳，哪些誰能查？';
const y=r(q);a.equal(y.choices.length,2);
for(const c of y.choices) {a(r(c.question,y.associationDisclosureRecordContext));a.equal(r(c.question),null);}
a.match(r(y.choices[1].question,y.associationDisclosureRecordContext).summary,/監事會依法查核/);
a.match(r('更正一下，只是要看會員大會議程和已經通過的年度決算數字，不索取誰的帳號或個人薪水，郵件能怎麼要求？',y.associationDisclosureRecordContext).summary,/書面索取/);
for(const s of ['工會會員要查本會三年的決算和財務憑證，如何提出？','協會買生日蛋糕能不能核銷？','協會會員已退會，想要查財報和憑證？','協會公開全體員工的薪資明細和年度決算，這樣可以嗎？'])a.equal(r(s,null),null);
