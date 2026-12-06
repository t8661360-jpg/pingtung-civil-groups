const assert=require('node:assert/strict'),test=require('node:test'),route=require('./association-charter-tally-order');
test('修章整個二十不截斷，口語和否定法院登記仍按兩道門檻',()=>{
 for(const q of ['只有縣府立案的一般協會，全體有資格會員50位，30位合法出席，20票贊成修章，出席和同意兩個門檻有達嗎？','咱協會就只有縣府立案啦，會員五十個，現場三十個，大家投贊成的剛好二十，章程改得過嗎？','不是向法院登記的社團法人，是縣府立案的普通協會，三十人到場、二十人贊成，應出席會員共五十名，這次修章能通過嗎？','一般協會只在屏東縣府立案，50名合資格、30名在場、20名贊成。修章結果如何，以及大會紀錄多少日報、章程條文改好後要向哪裡送？']){
  const a=route(q);assert.match(a.summary,/全體 50 人，至少 26 人出席/);assert.match(a.summary,/20 票達同意票門檻/);assert.doesNotMatch(a.summary,/法院法人採/);
 }
});
test('只有法院登記事實更正，保留三個票數與法律分流',()=>{
 const a=route('普通協會共50名，30人實到20贊成修章，已明確沒有法院法人登記。算是否通過、多久報縣府核備？');
 const b=route('只更正：其實已向法院辦法人登記，是全體社員大會，不是會員代表會議。其餘照舊。章程能通過嗎？',a.associationCharterTallyContext);
 assert.match(b.summary,/30 人出席至少 23 票/);assert.match(b.summary,/20 票未達.*差 3 票/);
});
test('不確定法人身分仍保留數字；代表制與相近類別不套全體會員',()=>{
 const q='我們社團法人想修章，不知道是不是已向法院登記。七十名、四十二來、二十八贊成，要先判人有沒有過半，然後真正要問哪一個關鍵身分？';
 const a=route(q);assert.match(a.summary,/36 人出席/);assert.match(a.summary,/28 票.*32 票/);
 for(const [choice,expected] of [[0,/28 票達/],[1,/28 票未達.*差 4 票/],[2,/不能拿全體社員/]])assert.match(route(a.choices[choice].question).summary,expected);
 assert.equal(route('普通合作社章程修改50位、30人出席、20位同意，能過嗎？'),null);
 assert.equal(route('法院登記的社團法人改章程，會員大會投票和LINE事後書面同意能混算嗎？'),null);
 const b=route('一般協會僅向縣府立案，總共50名會員，25人出席20票贊成修章。');
 assert.match(b.summary,/未達成會門檻/);
});
