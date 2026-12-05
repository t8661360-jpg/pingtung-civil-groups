const {test}=require('node:test');const assert=require('node:assert/strict');const {route}=require('./commercial-assembly-votes.js');
const g='商業同業公會';
test('一般案以有效全數及出席各過半，比較否定修章與口語',()=>{
 for(const q of [
 g+'有60位有效會員代表，37位出席，19票支持普通案，過嗎？',
 g+'60個代表都算，來37個，19個點頭，平常的案子過了沒？',
 g+'算得到的代表60位，37位出席，19票支持，不是章程，是普通案，算數嗎？',
 g+'會員代表大會有效應到60人，有效出席37位、普通案19票贊成。出席與同意門檻、能否過？'
 ])assert.match(route(q).summary,/31 位.*19 票.*一般議案達兩道門檻/);
});
test('修章40位；42到要28票，27票不過；只更正已知同意票',()=>{
 const a=route(g+'有效代表60人，42人出席，修章得27票，夠嗎？');
 assert.match(a.summary,/40 位.*28 票.*27 票未達/);
 const b=route('更正：同樣42人出席，只有同意票改成28張，修章過了嗎？',a.commercialAssemblyVotesContext);
 assert.match(b.summary,/40 位.*28 票達標/);
 assert.equal(route('更正：同樣42人出席，只有同意票改成28張，修章過了嗎？'),null);
 const c=route(g+'有60名有效代表，37位出席19票同意，一般案過了嗎？');
 assert.match(route('更正：數字都不變，只是這一案改成修改章程。',c.commercialAssemblyVotesContext).summary,/40 位.*37 位.*出席不足/);
});
test('停權與未知分母保留條件，矛盾票數不猜',()=>{
 const a=route(g+'名冊上有60名，這次37人出席、19票同意，有幾位停權不知道，一般案算過了嗎？');
 assert.match(a.summary,/還缺.*37 位.*19 票/);
 assert.match(a.steps.at(-1)[1],/不用提供姓名或名冊/);
 assert.match(route(g+'有60位有效代表、37位出席，普通案40票同意，過嗎？').summary,/對不上/);
});
test('縣商業會、工業公會、理事會、物產與混合不被提前攔截',()=>{
 const numbers='有60位有效代表、37位出席、普通案19票同意，過嗎？';
 for(const q of ['屏東縣商業會'+numbers,'工業同業公會'+numbers,'不是'+g+numbers,g+'理事會'+numbers,g+numbers+'另問會費',g+numbers+'跟縣商業會同場開會',g+numbers+'又問抵押和會議紀錄',g+'60位有效代表，37位出席，普通案19票而修章19票，兩個過嗎？'])assert.equal(route(q),null,q);
});
