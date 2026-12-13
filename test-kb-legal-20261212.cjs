'use strict';
// 2026-12-12 Notion 小屏待處理問題：法規問答 XP-Q-348、203、169、184 收錄（349、347 已有正確答案）
const assert=require('assert');
const r=require('./round-fixes.js');
const A=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
const has=(q,title,ks)=>{const a=A(q);assert.ok(a&&a.direct,q);assert.ok((a.title||'').includes(title),q+' => '+(a&&a.title));for(const k of ks||[])assert.ok(a.summary.includes(k),q+' 內文缺 '+k);return a;};
has('協會跟合作社可以用同一個地址嗎，負責人可以同一個人嗎','協會和合作社用同一個地址、同一個負責人',['人民團體法第6條','人民團體會務輔導辦法第8條','合作社法第9條','合作社法第40條第3項']);
{const a=A('社區發展協會跟合作社可以共用同一個辦公室地址嗎');assert.ok(!a||!/協會和合作社/.test(a.title||''),'只問地址交給共用會址模組');}
has('協會可以幫會員代辦保險收錢嗎，要不要報縣府','協會不能收錢代辦保險',['第9條、第163條','90萬元以上900萬元以下','要保單位','保險法第12條','社會團體財務處理辦法第16條']);
const ins=has('社團可以代辦保險嗎','協會不能收錢代辦保險',['保險法第167條之1']);
assert.ok(!ins.summary.includes('要不要報縣府'));
has('協會會員代表任期到了、理事還沒到期，要先改選哪一個','會員代表任期到了先改選會員代表',['人民團體法第23條第1款','人民團體選舉罷免辦法第28條','台內團字第1040054510號']);
has('理事長任期剩一個月，可以先把下年度預算花掉嗎','不可以：下年度的預算是下年度用的',['社會團體財務處理辦法第10條','人民團體法第34條']);
{const a=A('協會可以幫會員代繳保險費嗎');assert.ok(a&&/難倒小屏/.test(a.title),'只代繳保費維持固定用語');}
// 已有正確答案，維持不動
has('我是農業合作社社員，也想當協會理事，可以嗎','合作社社員也想當協會理事',[]);
// 反例：不要搶別的題目
for(const q of ['兩個協會可以共用同一個地址嗎','合作社搬社址要怎麼辦','志工保險要誰保','協會預算誰編']){const a=A(q);assert.ok(!a||!/協會和合作社|協會不能收錢代辦保險|下年度的預算是下年度用的/.test(a.title||''),q+' => '+(a&&a.title));}
console.log('ok test-kb-legal-20261212');
