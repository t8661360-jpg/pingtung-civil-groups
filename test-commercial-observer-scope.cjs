const assert=require('node:assert/strict'),{proxyRoute:r}=require('./meeting-proxy-by-organization.js');
const q=[
 '商業同業公會的會員代表大會開會，非會員代表的公司員工可以列席發言嗎',
 '換一題，我是商業同業公會的非代表員工，不是普通合作社社員，想旁聽會員大會但不投票。可以當然進去發言嗎？',
 '我們商業公會要開代表大會，同公司這位同仁未被派定，只想進去聽、說幾句。他算正式出席嗎？'];
for(const s of q){const a=r(s);assert.match(a.summary,/不是當然權利/);assert.match(JSON.stringify(a.steps),/不算出席門檻/);assert(a.refs.some(x=>x.source.includes('flno=19')))}
assert.notEqual(r('商業同業公會的會員代表，能否書面委託其他會員代表出席及投票？')?.questionState?.focus,'cross-commercial-guild-guest');
assert.equal(r('普通合作社社員大會非會員代表可以旁聽嗎？'),null);
assert.equal(r('商業同業公會誰能被派為會員代表？'),null);
console.log('Known commercial guild observer requests stay separate from statutory proxy, election and cooperation.');
