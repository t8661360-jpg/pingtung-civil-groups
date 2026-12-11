// 每日巡檢 2026-12-11：合作社選務人員由誰擔任（合作社選舉罷免辦法第20條）
const assert=require('assert');
global.window=global;
require('./round-fixes.js');
const ask=global.verifiedRoundAnswer||require('./round-fixes.js').verifiedRoundAnswer;
for(const q of ['合作社選務人員要什麼資格','合作社監票員誰來當','合作社選舉的選務人員由誰擔任','合作社選務人員有哪些','社員大會選舉的唱票員怎麼找','合作社改選要不要選務人員','合作社的發票員是誰指定']){
  const a=ask(q,{});assert(a&&/合作社選務人員/.test(a.title),q+' '+(a&&a.title));assert(a.summary.includes('第20條'));
}
for(const q of ['合作社選務人員可以領便當嗎','合作社監票員要不要在選票上簽章','合作社理事候選人可以當監票員嗎','協會選務人員由誰擔任','合作社選務人員有工作費嗎']){
  const a=ask(q,{});assert(!a||!/^合作社選務人員：/.test(a.title),q+' '+(a&&a.title));
}
console.log('test-daily-20261211c passed');
