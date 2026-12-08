const {test}=require('node:test');
const assert=require('node:assert/strict');
const {route}=require('./commercial-chamber-join');
test('no initial letter cannot mean an immediate fine, regardless of wording',()=>{
 for(const q of ['已依法開業的屏東公司應加入已設立的同業公會，從未收到入會書面通知。依商業團體法第63條，主管機關可以逕行開罰嗎？','我是開店的，不是公會，開了四個月，有對口公會，但連叫我加入的那封紙本都還沒收到。縣府能不能馬上開罰單？','不是問我該不該加入。還沒任何公會書面通知，公司的營業地已有對口同業公會。可否直接罰？']){
  assert.match(route(q)?.summary??'',/^不能.*直接開罰/,q);
 }
});
test('distinguish short first period and two verified expired periods',()=>{
 const a=route('我這家行號的同業公會有書面叫加入，第一次只給一個月。扣掉第一次是不是現在就能罰，兩關誰來寄？');
 assert.match(a.summary,/一個月.*不得少於三個月.*不能.*直接罰/);
 const b=route('更正，這家公司不是完全沒通知：公會已依法書面給了三個月也過了，主管機關後續再通知的三個月也已過仍未入會。這時依法能否裁罰？');
 assert.match(b.summary,/均合法通知且都已屆滿.*主管機關可依法裁罰/);
});
test('do not extend company entry penalties to dues, guilds, or association members',()=>{
 for(const q of ['一般協會公司會員沒有收到第一次書面入會通知能罰嗎？','商業同業公會本身沒有收到通知，要不要加入縣商業會，可以直接罰款嗎？','公司已加入同業公會、尚未收到書面欠費通知。可以直接開罰嗎？']){
  assert.notEqual(route(q)?.category,'商業團體｜公司入會通知及裁罰',q);
 }
});
