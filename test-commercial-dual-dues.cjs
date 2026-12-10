const test=require('node:test');
const assert=require('node:assert/strict');
const {route}=require('./commercial-dual-dues');
test('同義口語保留兩會各付及分送核算方式',()=>{
 for(const q of ['公司兼營兩業且真的加入兩個商業同業公會，兩邊常年會費都拿全公司營業額算嗎？','我們有兩種生意、兩邊公會也真的都有加。每家都拿整間公司的營業額算年費嗎，還是各算各那攤？']){
  const a=route(q); assert.match(a.summary,/不是兩邊都按全公司營業額/);assert.match(a.steps[0][1],/核算.*各附計算方法.*理事會/);
 }
});
test('兩類年費與事業費逐項，不把分算用到直會員',()=>{
 const a=route('不是公會會員資格之爭，問收費。甲公司兩業都加入各自公會，年費按什麼、各送誰通過？乙是屏東縣商業會的直接公司會員，團體會員最低六千，乙定六千五可不可以，原則要寫哪裡？甲另有商業同業公會的合法事業費，理事會自己調整可否，已依法退會能否請退合法的事業費？');
 assert.match(a.summary,/分開算.*6500 元超過 6000 元/);
 assert.match(a.steps[2][1],/會員大會決議.*依法退會不能請求退還/);
});
test('更正排除舊金額；不將等於判超過',()=>{
 const a=route('更正，屏東縣商業會向直接加入的丙公司收的不是六千五，而是六千，等於最低團體會員年費，章程也有這樣定。就金額上限這樣行嗎？');
 assert.match(a.summary,/並未超過/);
 assert.doesNotMatch(a.summary,/6500|不可以/);
});
test('未知只問缺的資料，真正入會／一般協會不劫持',()=>{
 const a=route('公司已加入兩個商業同業公會，年費照各自業務分開算嗎？另外縣商業會直接公司會員要繳6500元，團體會員最低不知道。');
 assert.match(a.summary,/分開算.*已知直接會員擬繳 6500 元，只需再確認各團體會員/);
 assert.equal(route('我們有兩種生意，未加入兩個商業同業公會，要不要加入還是先繳會費？'),null);
 assert.equal(route('一般協會同時問會費跟事業費，理事會可以單獨改嗎？'),null);
});
