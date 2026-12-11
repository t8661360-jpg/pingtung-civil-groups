// 每日巡檢 12/11：自己的房子當會址先答「可以」；「社區發展計畫誰訂」不再列團體名冊
const fs=require('fs'),assert=require('assert');
global.window=global;
require('./round-fixes.js');
const ask=global.verifiedRoundAnswer||require('./round-fixes.js').verifiedRoundAnswer;
for(const q of ['自己的房子可以當協會會址嗎','自己的房子可不可以登記當會址']){
  const a=ask(q,{});assert(a&&/可以/.test(a.title),q);assert(a.summary.startsWith('可以。'),q);
}
const must=ask('協會會址一定要自己的房子嗎',{});assert(must&&must.summary.startsWith('不用。'));
assert(fs.readFileSync('index.html','utf8').includes('|誰訂|誰定|誰擬|誰寫|誰編|找誰|'));
console.log('test-daily-20261211a passed');
