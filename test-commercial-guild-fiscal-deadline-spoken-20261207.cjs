'use strict';
const {test}=require('node:test'); const a=require('node:assert/strict');
const f=require('./annual-finance-assembly-branches');
const text=x=>[x.summary,...x.steps.flat()].join(' ');
test('商業同業公會年結，已審核但五月底前不能及時開：先報、事後追認',()=>{
 const x=f('商業同業公會今年五月底前不能開會員代表大會，理事會已經結好年度決算、監事也審了。可以先把監事審查送去縣府就算備查嗎？要不要先跟主管機關報、之後要不要追認？');
 a.equal(x.annualFinanceAssemblyBranchesContext.states.guild,'late');
 a.match(x.summary,/先報主管機關.*再提大會追認/);
 a.match(text(x),/年度終了後 3 個月內編/);
});
test('換序和否定更正不把更正前的否決當成現況',()=>{
 for(const q of ['更正：不是開過被否決，是五月底前真的沒辦法開會員代表大會。商業同業公會去年的決算可以等之後開才第一次報嗎？','商業同業公會年度決算監事已審，代表大會5月底前開不了。是三月底編好就算備查嗎？該先報主管機關嗎？後面還要大會追認嗎？']){
  const x=f(q); a.equal(x.annualFinanceAssemblyBranchesContext.states.guild,'late');a.match(text(x),/不能等追認後才第一次報/);
 }
});
test('已開未過與尚未開不同；不猜未知也不接合作社',()=>{
 const q='商業同業公會在五月底前已開會員代表大會，不是未能開，但去年的決算沒通過。還能套先報主管機關、之後追認那一套嗎？';
 const x=f(q); a.equal(x.annualFinanceAssemblyBranchesContext.states.guild,'rejected');a.match(text(x),/不適用沒開大會先報的例外/);
 a.equal(f('合作社年度決算開不了大會，是否要先報主管機關？'),null);
 const u=f('商業同業公會年度決算，大會5月底前能不能開還不確定，是否要先報主管機關？');
 a.equal(u.annualFinanceAssemblyBranchesContext.states.guild,'unknown');
 a.equal(u.choices.length,3);
 const v=f(u.choices[2].question,u.annualFinanceAssemblyBranchesContext);
 a.match(text(v),/不適用沒開大會先報的例外/);
});

test('年度報表已能編好，但公會明說五月底前開不了會員代表大會',()=>{
 const q='屏東的商業同業公會年度報表三月底能編好，但五月底前確定開不了會員代表大會。可不可以等大會開完才第一次報、該先跟誰說？';
 const x=f(q);
 a.equal(x.annualFinanceAssemblyBranchesContext.states.guild,'late');
 a.match(text(x),/先報主管機關.*再提請大會追認/);
 a.doesNotMatch(text(x),/合作社/);
});

test('已知單一商業同業公會時，明確更正開了但決算未過，保留團體而不套延期',()=>{
 const start=f('屏東的商業同業公會年度報表三月底能編好，但五月底前確定開不了會員代表大會。可不可以等大會開完才第一次報、該先跟誰說？');
 const q='不是開不了，是會員代表大會已開，但沒有通過去年決算。能先把這份當已核准送嗎，退回後誰重新編、要不要監事再看？';
 const x=f(q,start.annualFinanceAssemblyBranchesContext);
 a.equal(x.annualFinanceAssemblyBranchesContext.states.guild,'rejected');
 a.match(text(x),/不適用沒開大會先報的例外/);
 a.equal(f(q),null);
 a.equal(f('新題：'+q,start.annualFinanceAssemblyBranchesContext),null);
 a.equal(f('不是開不了，是合作社社員大會已開，但沒有通過去年決算。可以先送嗎？',start.annualFinanceAssemblyBranchesContext),null);
});