const {test}=require('node:test');
const a=require('node:assert/strict');
const {spokenAssemblyStage:answer}=require('./association-ordinary-annual-accounts.js');
const flatten=x=>[x.title,x.summary,...x.steps.flat()].join('\n');
test('oral no vote is not an approved decision; real meeting minutes still due',()=>{
 const x=answer('我們是一般協會，會員大會開完啦；去年帳有談了，但是票根本沒投。要不要先把這場紀錄送？會不會也等於把去年的帳報過了？');
 a.equal(x.annualAccountsContext.stage,'rejected');
 a.match(flatten(x),/不能當成大會已通過報備[\s\S]*實際閉會後30日/);
});
test('negated closed event does not start a fabricated clock',()=>{
 const x=answer('換新題，剛才大會其實根本沒有開，不是開完沒表決。我們是一般協會，若理事會及監事會已另依法決議，能直接報決算嗎，還是要等誰追認？');
 a.equal(x.annualAccountsContext.stage,'unheld');
 a.match(flatten(x),/追認後再報[\s\S]*沒有實際開會，不起算/);
});
test('correction to unheld lifts only the earlier stage',()=>{
 const p={stage:'rejected',spokenAssemblyStage:true};
 const x=answer('更正，大會根本沒開，不是開完沒表決，那可以先報備嗎？',p);
 a.equal(x.annualAccountsContext.stage,'unheld');
});
test('contrasts: other organizations, approval, ambiguous no vote and correction for later approval',()=>{
 for(const q of [
  '一般協會會員大會開完，理事會之前沒表決去年決算，兩邊紀錄要報嗎？',
  '普通合作社社員大會開完，去年帳有談但票根本沒投，紀錄要不要送備查？',
  '一般協會會員大會開完，去年帳已經在會員大會正式表決通過了，紀錄要不要送備查？',
  '一般協會會員大會還不確定有沒有開，去年帳的票根本沒投，紀錄要不要送備查？',
  '一般協會會員大會開完，去年帳原先沒表決，後來重新表決正式通過，紀錄要不要送備查？'
 ])a.equal(answer(q),null,q);
});

test('closed board and assembly have different minutes requirements',()=>{
 const x=answer('一般協會同一天有理事會、會員大會兩場，兩場都有實際閉會，大會只談年度決算沒表決。哪份紀錄一律要30日、哪份原則留存、可以把年度決算寫成通過嗎？');
 a.match(flatten(x),/實際閉會後30日[\s\S]*一般應留存/);
});
