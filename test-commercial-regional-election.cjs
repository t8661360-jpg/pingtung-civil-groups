const {test}=require('node:test'),a=require('node:assert/strict'),{route}=require('./commercial-regional-election');
test('formal wording and oral variants preserve total representatives and joint meeting',()=>{
 for(const q of ['屏東縣商業同業公會有四百名有效會員代表，想先按地區開會再選代表。可以嗎？是各區平均給名額，還是依各區原本代表人數比例？','同業公會有四百個代表，不是四百家廠商。分區開預備會是按人數比例選，還是每區一樣多？最後是各區各開就好，還是要合在一起開？'])a.match(route(q).summary,/400位.*比例.*合開代表大會/);
});
test('regional arithmetic, direct membership and dues-based representation do not mix',()=>{
 const d=route('甲是有400位會員代表的屏東縣商業同業公會，甲的兩區原代表300和100，共選40名分區代表，兩區該各分幾名，選完哪個會議行使原會員大會職權？乙是屏東縣商業會，一家直接會員公司想派兩個人，另一個團體會員則問代表要依地區平均或看其負擔經費比例。兩種會員回答分開。');
 a.match(d.summary,/30 名和 10 名/);a.match(d.steps[2][1],/不能派兩位.*負擔經費比例/);
 const e=route('更正只改甲，會員代表282位，不是400。以商業團體法第30條的分區預備會來說，甲還能直接照前面做嗎？乙的直接會員代表上限照舊。',d.commercialRegionalElectionContext);
 a.match(e.summary,/282位未達/);a.match(e.steps[1][1],/不能派兩位/);
});
test('ask only for the necessary denominator, never assert a boundary or port rule',()=>{
 a.match(route('商業同業公會想分區選代表，現在只知道有四百家會員公司，還不知道代表幾人。').summary,/先確認全體有效會員代表總數/);
 a.match(route('商業同業公會恰有300位會員代表，可以按地區分區選代表嗎？').summary,/不先把這個邊界當作已符合/);
 a.equal(route('商業同業公會社員大會書面委託可代理幾個？'),null);
 a.equal(route('工業同業公會有四百個會員代表，可以分區選代表嗎？'),null);
 a.match(route('重開一題，我說的是一般協會，不是商業同業公會，能直接引用商業團體法第30條嗎？').summary,/不直接適用/);
});
