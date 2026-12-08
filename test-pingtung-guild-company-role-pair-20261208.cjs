'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const r=require('./commercial-paired-admission');
test('one applicant is the guild itself; confirmed opposite guild presence changes only the company',()=>{
 const q='縣商業會要催兩個不同的會員對象，甲是未加入的縣內同業公會，乙是依法開業已確定沒有對口公會的公司。各要加入誰、乙一個月是從何時算、甲要被按月罰嗎、乙先由誰通知？';
 const x=r(q); a.match(x.summary,/甲公會本身要加入屏東縣商業會/);a.match(x.summary,/乙公司加入屏東縣商業會/);
 a.match(JSON.stringify(x.steps),/由縣商業會報請主管機關/);a.match(JSON.stringify(x.steps),/先書面通知/);
 const y=r('我說錯，乙確定有對口；甲仍是公會本身。請把兩個的加入對象再分開說。',x.localGuildContext);
 a.match(y.summary,/甲公會本身要加入屏東縣商業會/);a.match(y.summary,/乙公司加入屏東同一業別的商業同業公會/);
});
test('an actual mixed question with two known applicant types does not reuse the company clock for the guild',()=>{
 const x=r('甲是屏東的商業同業公會，乙是縣內新開業的公司，有對口公會。甲跟乙各加誰、都從開業算一個月嗎？');
 a.match(x.summary,/甲公會本身要加入屏東縣商業會.*乙公司加入屏東同一業別/);a.match(JSON.stringify(x.steps),/實際開業後一個月/);a.match(JSON.stringify(x.steps),/不套用在公會本身/);
});
test('only asks for company counterpart when unknown, and each choice preserves the guild',()=>{
 const x=r('甲是屏東的商業同業公會，乙是縣內已實際開業的公司，不確定有沒有對口公會。兩個各加入哪個團體？');
 a.equal(x.choices.length,2); for(const [i,c] of x.choices.entries()){
  const next=r(c.question,x.localGuildContext);a.match(next.summary,/甲公會本身要加入屏東縣商業會/);
  a.match(next.summary,i?/乙公司加入屏東縣商業會/:/乙公司加入屏東同一業別/);
 }
});
test('does not mistake one applicant, an industrial guild, or company-only pair for this combination',()=>{
 a.equal(r('我們屏東商業同業公會自己加入誰？'),null);
 a.equal(r('甲是屏東的工業同業公會，乙是屏東公司有對口公會，兩個各加入誰？'),null);
 const old=r('甲是屏東營業的公司，沒有相符商業同業公會，乙是已開業的另一家公司，有相符公會，兩家各加入誰？');
 a.notEqual(old?.localGuildContext?.guildCompanyPair,true);
});
test('unopened company and a follow-up on actual opening preserve both applicant roles',()=>{
 const x=r('甲是屏東的商業同業公會，乙是屏東縣內依法登記但尚未開業、確定沒對口公會的公司。兩個各加誰、乙是否從領照算、哪個開始才是一個月、甲不加是哪一種程序？');
 a.match(x.summary,/甲公會本身要加入屏東縣商業會.*乙公司加入屏東縣商業會/);
 a.match(JSON.stringify(x.steps),/尚未實際開業/);
 a.match(JSON.stringify(x.steps),/由縣商業會報請主管機關/);
 const y=r('補充：乙現在已在屏東實際開業，有沒有相符公會仍是確定沒有；甲的情況不變。請問乙的一個月開始算了嗎？',x.localGuildContext);
 a.match(y.summary,/甲公會本身要加入屏東縣商業會.*乙公司加入屏東縣商業會/);
 a.match(JSON.stringify(y.steps),/期限已從實際開業日起算/);
});
test('does not treat an explicitly uncertain status as a verified absence',()=>{
 const x=r('甲是屏東的商業同業公會，乙是屏東的公司，對口公會部分仍不確定沒有。兩邊加入哪個團體？');
 a.match(x.summary,/若有對口/);a.equal(x.choices.length,2);
});
