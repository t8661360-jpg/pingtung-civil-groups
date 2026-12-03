const test=require('node:test'),a=require('node:assert/strict'),{route}=require('./cooperative-stock-exit.js');
const q='我們是普通合作社，不是信合社。社員已繳的股款想拿來扣借款，能不能這樣做、要向誰要帳、如果改成正式退社是否同一件事？';
test('known ordinary cooperative: combine offset, written statement and hypothetical exit',()=>{
 for(const s of [q,'一般合作社，假如我正式退社之後這筆會一樣嗎？現在實繳股金能沖欠款、找誰核對？']){
  const r=route(s);a.equal(r?.paidOffsetPriority,true);a.match(r.summary,/不能直接抵銷.*明細.*另一件事/);a.match(JSON.stringify(r.steps),/第27條.*第30條/);a.equal(r.choices,undefined);
 }
});
test('no speculation when exiting has already happened or cooperative type differs',()=>{
 for(const s of ['普通合作社，我已退社，應付退股款能抵借款嗎？','信用合作社，我已繳股款想扣借款，如果正式退社是否同一件事？','普通合作社，我是不是能用尚未繳的股款抵債，如果退社一樣嗎？']) a.notEqual(route(s)?.paidOffsetPriority,true);
});
