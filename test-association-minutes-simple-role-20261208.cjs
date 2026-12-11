const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./record-access-role-guard.js');
test('會員口語要看監事開會紀錄，非監事也能看',()=>{
 const a=route('我是普通協會的會員，想在會裡翻一下監事開會記的內容，不是要外傳，能不能看？');
 assert.match(a.summary,/^可以/); assert.match(a.refs[0].source,/flno=12/);
});
test('更正是非會員，不套協會會員查閱權',()=>{
 const a=route('更正，我並不是那個協會的會員，只是一般民眾。只改此條件，我能否依同一條要求協會讓我看監事會紀錄？');
 assert.match(a.summary,/^不能/); assert.match(a.summary,/持有的文件/);
});
test('分開查閱與完整手機住址，無合法依據先遮蔽',()=>{
 const a=route('一般協會會員想看監事會的會議紀錄，能否把紀錄跟出席會員的完整手機、住址一起複印帶走？請分開答。');
 assert.match(a.summary,/^可以/); assert.match(JSON.stringify(a.steps),/先|遮蔽/); assert.match(JSON.stringify(a.steps),/別人的手機和住址不要一併帶走/);
});
test('只缺身分，選項保留紀錄查閱及個資界線',()=>{
 const a=route('一般協會想看監事會會議紀錄及一起複印完整手機住址，還沒說我是不是會員。');
 assert.equal(a.choices.length,2); assert.equal(a.recordAccessRoleContext.contacts,true);
 const b=route(a.choices[0].question,a.recordAccessRoleContext); assert.match(b.summary,/^可以/); assert.match(JSON.stringify(b.steps),/遮蔽/);
 const c=route(a.choices[1].question,a.recordAccessRoleContext); assert.match(c.summary,/^不能/);
});
test('不攔別組織、原始財務憑證、機關持有文件、或無前情選項',()=>{
 for(const q of ['合作社社員想查閱監事會紀錄','一般協會會員想查監事會會議紀錄與原始憑證','我是一般協會會員，想向縣府調閱監事會會議紀錄','櫃檯確認查閱身分:member'])assert.equal(route(q),null);
});
