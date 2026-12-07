const {test}=require('node:test'),a=require('node:assert/strict');
const {commercialProxyHeadcount:f}=require('./chair-candid-questions.js');
const original='商業同業公會會員代表大會親到18人，代理10份，代的人都只代1位而且是同個公會的正式代表。最後到的一份書面代理算嗎？';
test('distinguishes batch total and one late authorization',()=>{
 const r=f(original);
 a.match(r.summary,/上限 9 份/);
 a.match(r.summary,/合計最多 27 人/);
 a.match(JSON.stringify(r.steps),/其餘代理無效/);
 a.match(JSON.stringify(r.steps),/仍算本人出席/);
 a.match(f('不是只有一張委託，是每人只代一位；商業同業公會大會合計10份書面代理、本人到18位。可以算幾份？').summary,/27 人/);
 const smaller='商業同業公會會員代表大會，親到18人，代理8份，各是合格書面委託。這些能不能全部算？';
 a.match(f(smaller).summary,/8 份，出席合計(?:最多)? 26 人/);
 a.equal(f(original.replace('商業同業公會','一般協會')),null);
 a.equal(f(original.replace('會員代表大會','理事會')),null);
 a.equal(f(original.replace('代理10份','代理10份，另有12份書面代理')),null);
});
