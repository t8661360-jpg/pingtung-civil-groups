const {test}=require('node:test'),a=require('node:assert/strict'),{route:r}=require('./commercial-recall-counts.js');
test('unknown guild proposal stays unknown and chamber quorum still fails',()=>{
 const f=r('商業同業公會和縣商業會各有60名會員代表，分別要罷免執行職務有法定事由的理事。公會只有40位出席及27票贊成，沒說幾位提案；商業會60席、6人提、39人到、39人贊成。請分開算，不要拿商業會的六人當成公會提案數。');
 a.deepEqual(f.commercialRecallCountsContext,{guild:[60,null,40,27],commerce:[60,6,39,39]});
 a.match(f.steps[0][1],/還缺有權提出的代表人數/);
 a.match(f.steps[1][1],/39 位不足.*不能通過/);
});
test('spoken six proposers are not seven; scoped correction preserves attendance and votes',()=>{
 const f=r('我們商業同業公會全體會員代表61名，要罷免執行職務營私舞弊的監事，提案6人，到場41位、贊成28票，夠嗎？');
 a.match(f.summary,/至少 7 位提出，實際 6 位不足.*不能通過/);
 const g=r('更正上一題，是同一場商業同業公會的罷免，全體會員代表61名，只更新提案人數7名，41人出席、同意有28票都不變，這樣罷免通過嗎？', f.commercialRecallCountsContext);
 a.deepEqual(g.commercialRecallCountsContext.guild,[61,7,41,28]);a.match(g.summary,/三道人數門檻.*主管機關依法處理/);
 a.equal(r('另問一般協會出席隔天發現選舉票數有錯，是選舉異議，不是商業同業公會的理事罷免。該向誰書面提出？',g.commercialRecallCountsContext),null);
});
