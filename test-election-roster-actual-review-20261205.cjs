const test=require('node:test'),a=require('node:assert/strict');const {reviewTiming:f}=require('./election-roster-sharing');
test('recognize real review and oral selection date',()=>{
 for(const q of ['協會理事改選，選前十天理事會才開會審定會員資格並造冊，不是只在那天印出來。審定期限趕上了嗎？','我們協會快要選新理監事，離投票剩十天才把哪些會員能投票敲定，這樣來得及嗎？']){
  const r=f(q);a.match(r.summary,/會前10天.*少於法定十五天/);a.match(JSON.stringify(r.steps),/不先自行宣布選舉無效/);
 }
});
test('later unchanged printing is distinct from board review and printing alone remains insufficient',()=>{
 const r=f('協會理監事改選會前16天已由理事會審定資格並造冊且可查，會前10天只是重印原冊。這樣也算名冊審定太晚嗎？');
 a.match(r.summary,/會前16天.*達十五日/);a.doesNotMatch(r.summary,/少於/);
 const m=f('協會要選理監事，我只知道名冊選前十天才看到，不知道理事會是何時審定和造冊的。可以直接認定逾期嗎？');
 a.match(m.summary,/不能直接認定逾期/);
});
test('late review and continuing membership require both answers, not inappropriate privacy or resignation guidance',()=>{
 const r=f('協會理監事改選前只剩十天才由理事會審定名冊，不是重印。依法沒選舉權但還是會員的人要不要整筆刪掉？是重印就能補救嗎？');
 a.match(r.summary,/少於法定十五天/);a.match(JSON.stringify(r.steps),/姓名下端註明/);
 for(const q of ['普通合作社理監事改選，選前十天理事會才開會審定社員資格並造冊，這樣太晚嗎？','協會的名冊早就審定了，選前十天拿到，已被上傳公開網站，可以補救嗎？','協會改選後第十天才開第一次理事會，逾期嗎？'])a.equal(f(q),null);
});
