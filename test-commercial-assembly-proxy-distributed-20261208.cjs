'use strict';
const {test}=require('node:test'),a=require('node:assert/strict');
const {commercialProxyHeadcount:f}=require('./chair-candid-questions.js');
const p='商業同業公會會員大會。';
const q='有32人親自出席，有16人各拿一張有效書面委託，這樣一共能算幾位出席？';
test('distributed affirmative counts include all distinct holders, not the individual quantity',()=>{
 a.match(f(p+q).summary,/認列 16 份，出席合計 48 人/);
 a.match(f(p+'親自出席32人，另外有16位合格代表各自帶一份有效書面代理，共算幾人？').summary,/48 人/);
 a.match(f(p+'親自出席30人，16位各拿一張有效書面委託，一共幾人？').summary,/認列 15 份，出席合計 45 人/);
});
test('single, conflicting, missing and cross-meeting controls',()=>{
 a.match(f(p+q.replace('有16人各拿一張','只有1張')).summary,/33 人/);
 a.equal(f(p+q.replace('，這樣','，另有12份書面代理，這樣')),null);
 a.equal(f(p+'16位各拿一張有效書面委託，共算幾人？'),null);
 a.equal(f('商業同業公會理事會。'+q),null);
 a.equal(f('一般協會會員大會。'+q),null);
});
