const {test}=require('node:test'),a=require('node:assert/strict');
const {route}=require('./local-commercial-guild-enrolment.js');
test('registered trade can be deferred by the guild board before actual operation',()=>{
 const explicit='屏東公司的營業項目辦好公司登記，但還沒實際經營，這個業別有商業同業公會。可以暫緩入會嗎？';
 const simple=route(explicit);a.match(simple.summary,/理事會查明屬實後，才得決議暫緩/);
 a.match(route('我們屏東有家公司，這項生意只有登記、還沒真的開張，公會現在就要先加嗎？').summary,/如果屏東有該業對應/);
 a.match(route('不是停業，也不是已經開業後沒入會；是屏東商號新業務還沒開始營運，有對應的商業同業公會。是不是能等開業，誰能決定？').summary,/理事會查明/);
 const dual=route('屏東公司甲業已開業也已入公會，乙業有對應商業同業公會，但目前只有辦好登記、還沒開始做。乙暫緩入會可以找誰查、甲的會員資格會自動取消嗎？');
 a.match(JSON.stringify(dual.steps),/不會只因新增業務尚未經營就自動取消/);
 a.match(route('只改一件事：屏東這項有對應公會的業務已經實際開張。仍能以『尚未經營』暫緩嗎、開業後多久要辦？',dual.localGuildContext).summary,/實際開業後一個月/);
 a.notEqual(route(explicit.replace('有商業同業公會','沒有相符的商業同業公會'))?.localGuildContext?.scope,'commercial-registered-not-open');
 a.equal(route('商業同業公會一定要加入商業會會員嗎'),null);
});
test('two trades of one company are not accidentally routed as two companies',()=>{
 const f=require('./commercial-paired-admission.js');
 a.equal(f('屏東公司甲業已開業也已入公會，乙業有對應商業同業公會，但目前只有辦好登記、還沒開始做。乙暫緩入會可以找誰查、甲的會員資格會自動取消嗎？'),null);
 a.ok(f('屏東有兩家公司。甲公司已開業，有相符商業同業公會；乙公司還沒開始經營，但有相符商業同業公會。兩家公司各要加入哪個？'));
});
test('conflicting descriptions of the same trade do not yield a deferment',()=>{
 const q='我們屏東公司這項業已登記，原本還沒開始做，現在確實已經開業，另一業原本有公會。這項可以暫緩入會嗎？';
 a.doesNotMatch(route(q)?.title||'',/這項業務還未開始/);
});
