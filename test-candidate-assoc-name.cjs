const assert=require('node:assert/strict'),rf=require('./round-fixes.js');
const a=rf.verifiedRoundAnswer(rf.normalizeQuestion('理事長可以用協會名義參選鄉長嗎'),{});
assert.ok(a&&/協會不能以協會名義參選/.test(a.title),JSON.stringify(a&&a.title));
assert.match(JSON.stringify(a.statutes),/人民團體法第45條/);
console.log('PASS candidate association name');
