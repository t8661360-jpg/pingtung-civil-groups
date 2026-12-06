const {test}=require('node:test'),a=require('node:assert/strict');
const f=require('./election-incident-clock.js').route;
const sum=x=>x?.summary||'';
test('negative general procedure scope does not replace election 3-day path',()=>{
 const q='不是想重開大會，也不是問決議方法；我是普通合作社社員，那次沒到，只對理事改選宣布結果有意見。是會後三日還是一個月，送合作社還是縣府？';
 const x=f(q);a.match(sum(x),/會議後三日內.*書面.*主管機關.*郵戳/);a.equal(x.ballotIssueContext.attendance,'no');a.match(x.refs[0].source,/flno=37/);
});
test('absence corrected to physically present is not treated as the denied absence',()=>{
 const q='更正：同一普通合作社的選舉，我那天其實有到，但沒當場說，不能把我當沒出席。現在還能以三日內書面提出改選結果異議嗎？';
 const x=f(q,{issue:'coop-result',group:'coop',attendance:'no'});a.match(sum(x),/^不能用未出席者的三日.*你有出席.*當場沒提.*不予受理/);a.equal(x.ballotIssueContext.attendance,'yes');
});
test('missing attendance asks only attendance and both selections carry same election context',()=>{
 const x=f('普通合作社社員大會改選結果我有異議，我還沒說有沒有出席。請先說兩種方式，再只問我要補哪個事實，不要再查是不是合作社。');
 a.equal(x.ballotIssueContext.attendance,'unknown');a.equal(x.choices.length,2);
 for(const [i,v] of ['yes','no'].entries()){
  const y=f(x.choices[i].question,x.ballotIssueContext);a.equal(y.ballotIssueContext.attendance,v);a.equal(y.choices,undefined);
  a.match(sum(y),i?/^未出席.*三日內.*郵戳/:/^出席.*當場向會議主席/);
 }
});
test('two explicitly distinct issues get two clocks but cross association stays unresolved by this handler',()=>{
 const x=f('普通合作社社員大會有兩件事：我沒到，對宣布的選舉結果有異議，也想爭同場大會召集程序不合法。請分別說幾天或幾個月、從哪時開始、要書面給誰。');
 a.match(sum(x),/會議後三日內.*郵戳.*決議後一個月內/);a.deepEqual(x.refs.map(v=>v.source.split('flno=').at(-1)),['37','49-1']);
 const y=f('換新題：普通合作社的社員大會召集程序本身有瑕疵，不是選舉結果。我沒出席，依合作社法，從決議日起多久內、用什麼方式、交給誰？');
 a.match(sum(y),/決議後一個月內.*書面.*主管機關.*沒有出席/);a.equal(y.refs.length,1);
 a.equal(f('換新題：一般協會理事改選，沒當場講，何時寫異議？',{issue:'coop-result',attendance:'no'}),null);
});
