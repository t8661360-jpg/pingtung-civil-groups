const test=require('node:test'),assert=require('node:assert/strict');
const {registeredLiquidationBundle:run}=require('./liquidation-creditor-notice.js');
const base='大會才決議解散，誰做清算、多久內向法院報、債權人怎麼通知、可不可以先把餘款分會員？';
test('affirmative/correction selects registered corporation and separates both clocks',()=>{
 for(const p of ['更正，不是合作社，是法院已登記的一般社團法人；','一般協會已在法院辦妥社團法人登記；','我們是法院登記的社團法人；']){
  const result=run(p+base);assert.ok(result,p);
  const s=result.steps.map(a=>a.join('')).join('');
  for(const term of ['由董事負責','解散後15日','就任後15日','公告至少三次','三個月內','另外通知','自然人或營利團體'])assert.ok(s.includes(term),term);
 }
});
test('does not override other organizations, uncertain registration, or no dissolution',()=>{
 for(const p of ['不是社團法人，是一般合作社；','我們是一般協會，不知道法院有無登記；','一般協會還沒在法院辦法人登記；','法院已登記的社團法人跟合作社都要比較；','我們是法院已登記的社團法人，但還沒決議解散；'])assert.equal(run(p+base),null,p);
 assert.equal(run('法院已登記的一般社團法人已決議解散，清算完結後報法院期限及餘款分給會員？'),null);
});

test('confirmed registration keeps the original questions, not old unrelated context',()=>{
 const previous='我們是一般協會，不知道法院有無登記；'+base;
 const x=run('櫃檯確認清算登記:yes',previous);assert.ok(x);assert.equal(x.steps.length,4);
 assert.equal(run('櫃檯確認清算登記:no',previous),null);
 assert.equal(run('櫃檯確認清算登記:yes','普通合作社，不知道法院有無登記；'+base),null);
});
