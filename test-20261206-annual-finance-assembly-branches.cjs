'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),f=require('./annual-finance-assembly-branches.js');
const none='分開兩邊：一般協會與縣商業會都已在3月底編好去年度決算，但會員大會如期開不了。兩邊各要先經誰或先報誰、何時需要大會追認？';
const initial='甲是一般社會團體，乙是商業同業公會。兩邊去年年度決算大會都沒辦法如期開，另甲原定未開沒有閉會，怎麼算30天會議紀錄？';
test('否定一般協會後只答縣商業會；編造三月與五月底備查不混',()=>{
 const r=f('不是社會團體的一般協會，是屏東縣商業會去年整年的財務決算。一般理事會多久編、監事會先審嗎、會員代表大會有開時幾月前報備？');
 a.deepEqual(Object.keys(r.annualFinanceAssemblyBranchesContext.states),['chamber']);
 a.match(r.steps[0][1],/3 個月/);a.match(r.steps[0][1],/五月底/);a.match(r.steps[0][1],/監事會審核/);
});
test('一般與工商大會都延期：前置程序和追認報備順序不同',()=>{
 const r=f(none);a.deepEqual(r.annualFinanceAssemblyBranchesContext.states,{social:'late',chamber:'late'});
 a.match(r.steps[0][1],/追認後再報主管機關/);a.match(r.steps[1][1],/應先報主管機關，之後再提請大會追認/);
 a.doesNotMatch(r.steps[1][1],/次年五月底前/);
});
test('只更正乙、未知只問乙，保留甲與實際閉會；新題不沿用',()=>{
 const prior=f(initial).annualFinanceAssemblyBranchesContext;
 a.deepEqual(prior.states,{social:'late',guild:'late'});
 const b=f('只更正乙商業同業公會能如期開大會且已通過，甲一般社會團體還是延期。兩邊怎麼送或追認？',prior);
 a.deepEqual(b.annualFinanceAssemblyBranchesContext.states,{social:'late',guild:'regular'});
 a.match(b.steps[1][1],/五月底/);a.match(b.steps[2][1],/實際閉會後 30 日/);
 const u=f('只補充乙是否真的開完還沒核實；甲確定沒開，其他都不變。先答確定的。',b.annualFinanceAssemblyBranchesContext);
 a.deepEqual(u.annualFinanceAssemblyBranchesContext.states,{social:'late',guild:'unknown'});
 a.match(u.summary,/只需確認商業同業公會/);
 a.deepEqual(f(u.choices[0].question,u.annualFinanceAssemblyBranchesContext).annualFinanceAssemblyBranchesContext.states,{social:'late',guild:'regular'});
 a.equal(f(u.choices[0].question),null);
 a.equal(f('換題：普通合作社大會的書面通知提前幾天？',prior),null);
});
test('不攔截專戶、期間、沒有分類的年度與無關話題',()=>{
 for(const q of ['商業同業公會的興辦事業專戶年度決算大會何時報？','工會年度決算要何時報？','商業同業公會今年期中收支到本月的報表要怎麼填？','一般協會年度決算大會先臨時延後如何報？','商業同業公會的決算大會沒通過，能怎麼補救？'])a.equal(f(q),null,q);
});

test('同業公會與縣商業會在同一句分開，第一個如期，第二個延期',()=>{
 const r=f('同業公會和縣商業會兩邊分開：同業公會甲會員大會如期通過決算，縣商業會乙代表大會沒辦法及時召開。各應何時報主管機關，有無追認程序？');
 a.deepEqual(r.annualFinanceAssemblyBranchesContext.states,{guild:'regular',chamber:'late'});
 a.match(r.steps[0][1],/次年五月底前/);a.doesNotMatch(r.steps[1][1],/次年五月底前/);
 a.equal(f('我們同業公會年度決算何時審核報送？'),null);
});
