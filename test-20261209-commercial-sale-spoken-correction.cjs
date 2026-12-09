const {test}=require('node:test'),a=require('node:assert/strict'),{plainCommercialSale:f}=require('./property-security-triage.js');
const sole='是同業商業公會要把自家會館賣掉，六十個代表來三十九，來的人都贊成，可以簽買賣了嗎？';
test('spoken and explicit votes close rather than permit a sale without quorum',()=>{
 for(const q of [sole,'商業同業公會會員代表應到60、有效出席39，全票同意出售公會會館。能不能通過？'])a.match(f(q)?.summary||'',/至少要40位出席。實到39位，出席不足/);
});
test('separate known ordinary agenda and unknown chamber representative count',()=>{
 const r=f('屏東商業同業公會代表60實到39，賣會館39票、普通案20票，各過嗎？如果不能賣可以先簽嗎？另問它加入縣商業會算團體還公司會員，可派多少代表需要知道什麼？');
 a.match(r?.summary||'',/不能當成通過或先簽約/);a.match(r.steps[1][1],/普通案20票達票數/);a.match(r.steps[2][1],/團體會員.*負擔經費比例/);
});
test('only change numeric sale facts, and no known yes votes asks just what matters',()=>{
 const h=f(sole).propertySecurityContext;
 a.match(f('只改公會會館出售案實際有效出席40、贊成26，其他不變。達出席門檻後同意票是否夠？',h)?.summary||'',/至少要27票同意。這一案有26票，票數不足/);
 a.match(f('商業同業公會應到60、出席40人，出售會館的同意票沒提供，可以先簽嗎？')?.summary||'',/至少27票；請補/);
 for(const q of ['一般協會應到60、有效出席39、賣自有會館，26票同意。','商業同業公會出售會館，應到60，實到39，其中有代理，39票贊成。','商業同業公會應到60、實到39，購置會館可以嗎？'])a.equal(f(q,h),null,q);
});
test('a rejected sale or lending the room is not a disposition vote',()=>{
 a.equal(f('商業同業公會應到60、出席39人，不是賣會館，是借給別人用一天，可以嗎？'),null);
});
test('commercial spoken and reshuffled language, separate ordinary motion and sale vote correction',()=>{
 for(const s of [
 '屏東縣的商業同業公會要出售自有會館，全體有效代表60人、40人合法出席、26票同意。已成會嗎、能簽買賣契約嗎？',
 '我們商業的同業公會要賣自己那棟會館，應到六十個、本人實到四十個，二十六個說好。可以簽了沒？',
 '有26票贊成、40人有效到會，應出席60。這不是借場地也不是購買，是商業同業公會出售名下房屋；票數夠嗎？'
 ]) a.match(f(s)?.summary??'',/至少要27票同意。這一案有26票，票數不足/);
 const x=f('甲商業同業公會60應到、40合法到、26票贊同賣會館；還有同一會議普通提案21票。兩案各過嗎、是否可以先簽出售？');
 a.match(x?.summary??'',/26票，票數不足/);
 a.match(x.steps[1][1],/普通案21票達/);
 const y=f('只改出售會館同意票從26變27，原本40出席、普通案21票不變，這樣能不能依程序辦出售還要不要備查？',x.propertySecurityContext);
 a.match(y?.summary??'',/27票，票數達門檻/);a.match(y.steps[1][1],/普通案21票達/);
 a.match(f('換題：這個同業公會全體代表60，39人實到、39票全同意賣會館，能不能算成立？',y.propertySecurityContext)?.summary??'',/先確認團體類型/);
 a.match(f('商業同業公會全體代表60，39人實際出席、39票全同意賣會館，能不能算成立？')?.summary??'',/出席不足/);
});

test('spoken house sale, rejected rental, effective affirmative votes, and colon-separated matters',()=>{
 for(const q of ['我們商業同業公會要賣自家房子，總共六十個代表，只來三十九個，每個都說好。能不能照這個結果去賣？','不是租借場地，是賣商業同業公會名下的房地。60位會員代表實到39位，39都贊成，不能只靠同意票多就算過嗎？'])a.match(f(q)?.summary??'',/出席不足/);
 a.match(f('更正同一個商業同業公會出售會館，總共60位，現場確認40位有效出席、27票有效同意。兩道票數門檻夠嗎、決議通過後是否要備查？')?.summary??'',/27票，票數達門檻/);
 const x=f('同時問商業同業公會兩筆，六十個代表、四十位出席：普通議案21票、出售會館26票。哪項票數過，哪項不過？');
 a.match(x?.summary??'',/26票，票數不足/);
 a.match(x.steps[1][1],/普通案21票達/);
 a.match(f('只知道有39個代表同意賣公會房地，沒說是商業同業公會、一般協會或其他，沒給全體或實到，能說通過嗎？')?.summary??'',/不能只憑/);
});
