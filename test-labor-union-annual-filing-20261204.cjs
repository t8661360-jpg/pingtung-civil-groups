const {test}=require('node:test'),assert=require('node:assert/strict'), route=require('./labor-union-meeting-rules');
const cases=[
'我們是職業工會，會員大會已通過去年的決算，要多久內報主管機關備查？',
'我們工會大會都點頭了，去年那本決算要幾天內送主管機關？',
'不是問理事會編表，我們是工會，去年決算會員代表大會已表決過，要隔多久以前送？',
'另問，我們是職業工會，只有理事會先編出年度決算，會員大會還沒通過；現在要送縣府嗎、三個月和三十天各從哪天算？'];
test('工會決算問報備優先分流，不猜表決結果',()=>{
 for (const q of cases){const rr=route(q);assert.equal(rr.questionState.focus,'labor-union-annual-filing',q);assert.match(rr.steps.flat().join(''),/年度結束後三個月內編製.*監事會決議.*大會議決通過後三十日內/s);assert.equal(rr.choices,undefined);}
 assert.match(route(cases[2]).summary,/是否議決通過/);
 assert.match(route(cases[3]).summary,/還沒通過.*還沒開始/);
});
test('改口與跨組織、相近會務反例',()=>{
 const ctx=route(cases[0]).laborUnionMeetingContext;
 assert.match(route('更正，是大會還沒通過決算，三十天可以從理事會開完開始算嗎？',ctx).summary,/還沒開始/);
 assert.equal(route('更正，不是職業工會，我們是商業同業公會；會員大會已通過年度決算，幾月前要報主管機關？',ctx),null);
 assert.notEqual(route('換一題，我們是職業工會，會員代表大會討論決算，幾票才能表決通過？',ctx)?.questionState?.focus,'labor-union-annual-filing');
 assert.equal(route('換一題，決算的三十天起算點？',ctx),null);
});
