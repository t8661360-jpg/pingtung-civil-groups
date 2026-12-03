const test=require('node:test'),a=require('node:assert/strict'),{route}=require('./association-chair-resignation-deadlock');
const examples=[
 '一般協會理事長只是口頭說退，尚未生效，能不能先選新理事長、先報名冊？',
 '我們是普通協會，理事長只說他不做了，辭任還沒生效，其他理事可不可以就先選替代人並送縣府？',
 '一般協會的負責人只是口頭想辭，還沒正式卸任，能直接換人、要不要先把名冊送出去？'
];
test('explicitly ineffective resignation, not a vacancy or a filing',()=>{
 for(const q of examples){
  const r=route(q);a.equal(r?.explicitPendingChair,true,q);
  a.match(r.summary,/尚未生效.*不能.*補選.*不能.*異動/);
  a.match(JSON.stringify(r.steps),/章程.*暫代.*實際有異動.*30日/);
 }
 a.match(route(examples[2]).summary,/如果你說的負責人是理事長/);
});
test('an effective resignation and a non-association are not caught by the early route',()=>{
 const approved='一般協會理事長以前口頭說退尚未生效，現在已經依法准辭，已出缺，補選及名冊怎麼辦？';
 a.notEqual(route(approved)?.explicitPendingChair,true);
 for(const q of [examples[0].replace('一般協會','普通合作社'),examples[0].replace('一般協會','商業公會'),examples[0]+' 另問，可否連署召會？']){
  a.notEqual(route(q)?.explicitPendingChair,true,q);
 }
});
