const {test}=require('node:test'),a=require('node:assert/strict'),{socialPlainProxy:f}=require('./representative-proxy-cap');
const cases=['一般協會，理事會那天我理事本人去不了，可不可以找人先替我投？','我們是一般協會，理事開的那個會，我去不了，可以請另一位理事幫我投嗎？','協會的理事要一起開會，我缺席，叫另外一個理事幫忙舉手算我的票嗎？','我們協會理事大家開會，我人不能到，能請同會的理事幫我按贊成嗎？'];
test('ordinary association director cannot delegate vote, across vernacular equivalents',()=>{
 for(const q of cases)a.match(f(q)?.summary||'',/^不可以。.*理事會.*本人出席.*代投/);
 a.match(f('一般協會監事們開會那天我去不了，能請同會的監事幫我按反對嗎？').summary,/監事會.*不能/);
 const ctx=f(cases[1]).boardAttendanceContext;
 a.match(f('更正，我說的是會員大會，不是理事會。我是會員不能到，可以書面拜託另一位會員嗎？',ctx).summary,/可以|可用書面委託.*最多代理一人/);
 a.match(f('更正，不是理事開會，是一般協會的會員大會，我沒法到，可用書面請另一位會員替我投票嗎？',ctx).summary,/可用書面委託/);
});
test('do not assume an unrelated board, membership, or both meeting types',()=>{
 for(const q of ['普通合作社，理事開的那個會我不能去，請另一位理事幫我投嗎？','商業公會理事大家開會，可以請另一位理事幫我按贊成嗎？','一般協會同時問會員大會和理事會，我請別的理事幫我投？'])a.equal(f(q),null);
});
