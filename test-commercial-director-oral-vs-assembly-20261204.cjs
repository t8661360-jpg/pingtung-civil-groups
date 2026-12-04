const {test}=require('node:test'),a=require('node:assert/strict'),{commercialDirectorMeeting:d,proxyRoute:r}=require('./meeting-proxy-by-organization.js');
const qs=[
 '商業同業公會的理事今天不能到，可以寫委託請別位理事代出席嗎？',
 '商業公會理事請假，能拜託我們另外一個理事代他到會嗎？',
 '我們商業同業公會，有理事走不開，讓別位同職的幫他簽到、代投可以嗎？',
 '商業同業公會，有理事不克出席，我們可用同事代理湊開會人數嗎？'
];
const correction='更正，不是理事會，是商業同業公會會員代表大會。30名本人到，另有16份合法書面委託，由不同代表各持一份，16份能全算嗎？';
test('oral absences retain the conditional board answer and no generic open permission',()=>{
 for(const q of qs)a.match(d(q)?.summary,/理事會、監事會，須本人出席，不能找人代簽或代投/);
 const mixed=d('商業同業公會理事會召集時，有事能叫別的代表代理嗎；會員大會30名本人到，另有16份合法書面委託，能全算嗎？');
 a.match(mixed.summary,/本人未到不能增加出席或票數/);
 a.match(mixed.steps.flat().join(' '),/30人親到，最多15份代理。不能把16份都算進出席/);
});
test('corrected assembly must not inherit director context; alternate organizations unaffected',()=>{
 const old=d(qs[0]).meetingProxyByOrgContext;
 a.equal(d(correction,old),null);
 a.match(r(correction,old)?.summary,/不能把 16 份全算進去.*上限 15 人/);
 a.equal(d(qs[0].replace('商業同業公會','工業同業公會')),null);
 a.equal(d('我們的商業同業公會，會員代表大會有一位代表不能來，可以找另一位代表代理嗎？',old),null);
});
