'use strict';
const {test}=require('node:test');
const a=require('node:assert/strict');
const f=require('./annual-finance-assembly-branches');
const text=x=>[x.summary,...x.steps.flat()].join(' ');
const q='商業同業公會的年度決算已編妥，五月底前確定不能召開會員代表大會。是否必須先向主管機關報告、事後再交大會追認？';
const past=f(q).annualFinanceAssemblyBranchesContext;
const yes='更正，不是開不了，是會員代表大會已經開完而且通過了去年決算，原來那個不能及時開的先報追認程序還要用嗎？';
test('明確更正同一商業同業公會已開且通過，保留團體並改回通常程序',()=>{
 for(const x of ['不是沒開，是代表大會五月底前就已經召開並通過年度財報。決算要何時備查？']){
  const out=f(x,past);
  a.equal(out.annualFinanceAssemblyBranchesContext.states.guild,'regular');
  a.match(text(out),/如期通過後，於次年五月底前報請主管機關備查/);
  a.doesNotMatch(text(out),/應先報主管機關/);
 }
});
test('假設、已開未過、沒有上下文及不同團體不當已通過',()=>{
 a.equal(f(yes),null);
 a.equal(f('新題：'+yes,past),null);
 a.equal(f('更正，不是開不了，是社員大會開完而且通過去年決算，我們是合作社。',past),null);
 a.notEqual(f('更正，不是開不了，是會員代表大會已經開完而且通過了去年決算，但後來決議被撤銷。',past)?.annualFinanceAssemblyBranchesContext?.states?.guild,'regular');
 a.notEqual(f('更正，不是開不了，是會員代表大會已開完，但假設能通過去年決算該怎麼辦？',past)?.annualFinanceAssemblyBranchesContext?.states?.guild,'regular');
 a.equal(f('不是開不了，是會員代表大會已開，但沒有通過去年決算。能先把這份當已核准送嗎？',past).annualFinanceAssemblyBranchesContext.states.guild,'rejected');
});

test('已通過不等於有如期，缺日期時只澄清時點',()=>{
 const x=f(yes,past);
 a.equal(x.annualFinanceAssemblyBranchesContext.states.guild,'approved-undated');
 a.match(text(x),/只需再確認大會是否在五月底前/);
 a.equal(x.choices.length,2);
 a.equal(f('不是沒開，是代表大會已如期召開並通過年度財報。決算要何時備查？',past).annualFinanceAssemblyBranchesContext.states.guild,'approved-undated');
 const t=f(x.choices[0].question,x.annualFinanceAssemblyBranchesContext);
 const l=f(x.choices[1].question,x.annualFinanceAssemblyBranchesContext);
 a.match(text(t),/如期通過後，於次年五月底前報/);
 a.match(text(l),/後來通過不會補回/);
 a.equal(f(x.choices[1].question,past),null);
});
