'use strict';
const test=require('node:test'),a=require('node:assert/strict'),{route}=require('./commercial-chamber-actor-seats');
test('縣商會直接會員不能套同業公會的一般在職員工',()=>{
 let q='我們沒對口公會、直接加屏東縣商會，老闆沒空，可以找公司的會計來當會員代表嗎？他不是經理。';
 const r=route(q);a.match(r.summary,/不能只憑會計或一般員工身分/); a.match(r.summary,/確認是否具公司負責人/);
 let p=route('沒有對口公會，直接加入屏東縣商會。可以派公司的會計當代表嗎？會計同時兼任公司的經理人。');
 a.match(p.summary,/可以出任縣商業會的唯一代表/);
 a.match(route('屏東縣商業會沒有對口公會的直接會員公司，派會計當代表？他同時兼任公司的經理人。').summary,/可以出任縣商業會的唯一代表/);
});
test('不吞其他團體及獨立議題',()=>{
 for(const q of ['不是問屏東縣商會，是商業同業公會的成年在職會計，可以當會員代表嗎？','屏東縣商會直接會員可否派會計當代表？團體會員又派幾位？','屏東縣商會直接會員可否派會計當代表？會員大會賣不動產的票數是幾票？']) a.doesNotMatch(route(q)?.summary||'',/不能只憑會計或一般員工身分/);
});
