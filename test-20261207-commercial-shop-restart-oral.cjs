const test=require('node:test'),assert=require('node:assert/strict');
const evaluate=require('./commercial-member-business-stages.js');
const route=typeof evaluate==='function'?evaluate:evaluate.route;
test('verified colloquial no resumption vs uncertainty',()=>{
const q='我們商業同業公會那家店歇了一整年，查了還沒重新做生意，也不是永久停業。會員是不是直接沒了，還是理事會要先過再送？';
let a=route(q);assert.match(a.steps[0][1],/不會自動註銷.*理事會通過.*原發證機關/);
a=route('我們商業同業公會那家店停業一整年，還沒重新做生意這說法不確定是否重新做生意。現在可以直接註銷會員會籍嗎？');assert.match(a.steps[0][1],/尚不能確定/);
});
