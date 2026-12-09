const {test}=require('node:test'),a=require('node:assert/strict'),f=require('./annual-finance-assembly-branches');
const text=x=>JSON.stringify(x?.steps??[]);
test('commercial annual closing identifies the five tables, date and correct article, distinct from minutes',()=>{
 const x=f('商業同業公會年度決算，會員大會如期通過，問次年五月底前送哪些財務報表、會議紀錄多久備查？');
 a.match(x?.summary??'',/五月底前/);
 for(const n of ['收支決算表','現金出納表或現金流量表','資產負債表','財產清冊','基金收支表','工作報告','審核意見書'])a.ok(text(x).includes(n),n);
 a.match(text(x),/會議後 15 日/);
 a.ok(x.refs.some(r=>/D0050106&flno=12/.test(r.source)));
});
test('plain language, institution split, unresolved approval and no-reopen correction',()=>{
 const x=f('我們同業公會去年那套帳，大會已過了，五月底前哪些表要交，錢的表叫哪些？');
 a.match(text(x),/收支決算表/);
 const y=f('商業同業公會和縣商業會都照常開會員大會且已通過去年的決算，分別何時報哪幾張、兩者的會議紀錄是否也五月底前才要送？');
 a.equal(y?.annualFinanceAssemblyBranchesContext?.states?.chamber,'regular');
 a.equal(y?.annualFinanceAssemblyBranchesContext?.states?.guild,'regular');
 const z=f('商業同業公會年度決算，會員大會來不及如期開，五月底之前先報還是等追認？');
 a.match(text(z),/先報主管機關/);
 const follow=f('更正，只有公會改成如期通過決算，請只說決算期限和書表，其他不用重答。',z?.annualFinanceAssemblyBranchesContext);
 a.match(follow?.summary??'',/五月底前/);a.match(text(follow),/基金收支表/);a.doesNotMatch(text(follow),/先報主管機關/);
 a.equal(f('普通協會要怎麼填今年補助收支報表？'),null);
});
