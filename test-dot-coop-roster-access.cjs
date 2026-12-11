const test=require('node:test'),assert=require('node:assert/strict'),{route}=require('./record-access-role-guard.js');
test('clear membership includes ordinary Taiwanese expressions and negated publication',()=>{
 for(const q of ['普通合作社社員本人能查閱合作社的社員名簿嗎？','我是普通合作社的一份子，想翻一下社裡面那本社員名冊，可以嗎？','不是我要在網路上公告，是普通合作社裡，我有社員身分，想看社員名簿，可以查閱嗎？'])assert.match(route(q)?.summary??'',/可以.*35、37條.*社員名簿/);
});
test('statutory finance and roster are distinct from unrelated private documents',()=>{
 const q='普通合作社，我是社員，想查本年度決算和社員名簿；查閱可以連身分證號及別人存摺都帶走嗎？';
 assert.match(route(q)?.summary??'',/社員名簿.*第36條.*不等於可以帶走別人的身分證號或存摺/);
});
test('a borrower with no membership does not get access from section 37',()=>{
 assert.match(route('更正我沒有社員身分，也不是合作社的債權人，只欠合作社一筆款，可以依第37條查社員名簿嗎？')?.summary??'',/不能依合作社法第37條.*社員名簿/);
});
test('not a change to credit cooperatives, unknown or hypothetical status, or ordinary associations',()=>{
 for(const q of ['信用合作社，我是社員，能查社員名簿嗎？','如果我是社員，普通合作社能查社員名簿嗎？','普通合作社，我不確定我是社員，能翻社員名冊嗎？','一般協會，我是會員，要查選舉名冊。'])assert.doesNotMatch(route(q)?.summary??'',/自己的普通合作社/);
});
