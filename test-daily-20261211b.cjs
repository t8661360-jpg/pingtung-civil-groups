// 每日巡檢 2026-12-11：訂金能否核銷不先答「要」；選務人員資格不先答「要」
const assert=require('assert');
global.window=global;
require('./round-fixes.js');
const ask=global.verifiedRoundAnswer||require('./round-fixes.js').verifiedRoundAnswer;
{const a=ask('活動沒辦成，已經付的訂金可以核銷嗎',{});assert(a&&/訂金能不能核銷/.test(a.title),a&&a.title);assert(!a.summary.startsWith('要。'));assert(/繳回/.test(a.summary));}
{const a=ask('補助的活動沒辦成，錢要繳回嗎',{});assert(a&&a.summary.startsWith('要。'),a&&a.title);}
{const a=ask('選務人員要什麼資格',{});assert(a&&/資格/.test(a.title),a&&a.title);assert(a.summary.startsWith('法規沒有訂'));}
{const a=ask('選舉要不要設監票人員',{});assert(a&&a.summary.startsWith('要。'),a&&a.title);}
{const a=ask('合作社選務人員要什麼資格',{});assert(!a||!/可以當合作社社員/.test(a.title),a&&a.title);}
console.log('test-daily-20261211b passed');
