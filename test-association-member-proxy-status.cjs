const test=require('node:test'),assert=require('node:assert/strict');
const {route,proxyMemberStatus:f}=require('./member-death-election-continuity.js');
test('確定在籍不等於死亡，且可更正再更正',()=>{
 const direct='一般協會會員大會要選理監事，現任會員已退休但仍在籍，未過世也未退會。可否寫委託書讓同會會員代理出席？';
 assert.equal(route(direct),null);
 assert.match(f(direct).summary,/書面委託.*最多只能代理一位/);
 assert.match(f('我們協會有一個會員還在啦，只是生病走不動，能不能寫個紙託別的會員幫他去開大會？').summary,/仍有.*有效會員資格/);
 const first=f('換題，一般協會會員已於大會前過世，非會員家屬可用他生前簽的委託去會員大會嗎？');
 assert.match(first.summary,/不能再用/);
 const second=f('更正，他沒有過世，也沒有退會，只是住院。本人還能書面委託同會別的會員去大會嗎？',first.proxyState);
 assert.match(second.summary,/書面委託/);
 assert.match(f('再更正，這一位會員後來確定在大會前過世了。那張舊委託還能用嗎？',second.proxyState).summary,/不能再用/);
});
test('傳聞、團體會員、合作社、真退會、一般相近題不由新規則推定',()=>{
 for(const q of ['一般協會會員聽說過世，但尚未確認。大會還沒開，舊委託書到底怎麼處理？','普通合作社社員住院，是否可以請非社員家屬代出席社員大會？','一般協會會員沒有過世卻已退會，能委託其他會員代去大會嗎？','公司團體會員的代表確定在會前過世，可否繼續用舊委託給新代表？','會員大會如何委託？'])assert.equal(f(q),null);
});
