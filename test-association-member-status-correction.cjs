const {test}=require('node:test'),a=require('node:assert/strict'),route=require('./association-former-member-access');
test('在籍否定、肯定退會、會籍不確定與團體對照各自分流',()=>{
 const original='更正，我現在還是會員，不是已經退會；我想查上次會員大會決議，不要會費也不要身分證名單，要怎麼向協會申請？';
 const prior={status:'former'};
 a.equal(route(original,prior)?.formerAssociationRecordContext.status,'member');
 a.match(route(original,prior).steps[1][1],/第12條查閱會議紀錄/);
 a.equal(route('一般協會我只是辭職，不是早就退會，想看會議紀錄').formerAssociationRecordContext.status,'member');
 a.equal(route('協會原本是會員但現在已經退會，想查自己的繳費紀錄').formerAssociationRecordContext.status,'former');
 a.equal(route('協會說我已經退會，我不確定會籍，可以查本人資料嗎').formerAssociationRecordContext.status,'unclear');
 a.equal(route('換題，普通合作社我沒有退會，想查看社員大會紀錄',prior),null);
});
