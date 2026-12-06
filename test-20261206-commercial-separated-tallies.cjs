const test=require('node:test'),assert=require('node:assert/strict');
const {route}=require('./commercial-assembly-separated-tallies.js');
const hard='把兩邊分開：先問商業同業公會會員大會應到40、實到27、贊成18，普通提案是否能過、修改章程是否能過；再問縣商業會代表大會應到40、實到26、贊成20，普通提案是否能過、修改章程是否能過？兩邊修章應到會至少幾人，不能拿另一場補。';
test('named bodies: exact separate examples and ordinary versus amendment',()=>{
 const a=route(hard);assert.equal(a.steps.length,4);assert.match(a.summary,/商業同業公會｜修章案[^。]+27位|商業同業公會｜修章案：全體 40 位，須至少 27 位/);assert.match(a.steps[1][1],/同意至少 18 票，18 票也達標/);assert.match(a.steps[2][1],/同意至少 14 票，20 票也達標/);assert.match(a.steps[3][1],/出席不足/);
});
test('spoken numbers, reversed order and global charter-only scope',()=>{
 const a=route('同一天縣商業會跟商業同業公會各自改章程。縣商業會應到四十、實到二十六、贊成二十；同業公會應到四十、實到二十七、贊成二十。兩邊各有沒有過？');assert.equal(a.steps.length,2);assert.match(a.steps[0][1],/出席不足/);assert.match(a.steps[1][1],/18 票，20 票也達標/);
});
test('scoped correction uses unchanged denominator and leaves other body unaltered',()=>{
 const a=route('只更正上一題後半：縣商業會實到二十七、同意十七，其他照舊。同業公會不用改。縣商業會普通案和修章現在各過了沒，修章還差幾票？',route(hard).commercialSeparatedTallyContext); assert.equal(a.steps.length,2);assert.match(a.steps[1][1],/未達，還差 1 票/);assert.deepEqual(a.commercialSeparatedTallyContext.guild,[40,27,18]);
});
test('leaves incomplete or unrelated namespaces and different motion tallies alone',()=>{
 for(const q of ['換題，不是商業團體。一般協會會員大會修章，會員40、出席26、贊成20，過了嗎？','本商業同業公會應到40、實到27、兩案各不一樣的票，普通案13票和修章18票能過嗎？','縣商業會和商業同業公會都修章：縣商業會應到40、實到27、贊成20，另一場出席不確定，兩邊能過嗎？','商業同業公會會員代表應到40、有效出席26、贊成20，這次不是修章，改選有沒有過？'])assert.equal(route(q),null,q);
});
