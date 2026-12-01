const assert = require('node:assert/strict');
const {route} = require('./association-charter-floor-amendment.js');
const text = a => JSON.stringify(a || {});
const ref = a => (a?.statutes || []).some(x => /256745/.test(x.source || ''));
for (const q of [
 '協會想修章程，大會通知只有寫工作報告沒列修章，可以在臨時動議直接表決嗎？',
 '我們協會開會員大會，當場要加一案改章程可以嗎？',
 '協會會員大會事前沒有把修章列進議程，現場想提案表決行嗎？'
]) {
 const a = route(q,{});
 assert(ref(a),q);
 assert.match(a.summary,/合法召集.*臨時動議/,q);
 assert.match(text(a),/過半數出席.*出席人數三分之二以上/,q);
}
const late = route('更正，協會會員大會的通知三天前才發，現在要現場改章程，補寄議案可以嗎？',{});
assert(ref(late));
assert.match(late.summary,/不能補救/);
const later = route('協會昨天才寄通知，下個月會員大會可以現場臨時動議修章嗎？',{});
assert(ref(later));
assert.match(later.summary,/可以提出/);
assert.match(text(later),/法人登記者.*四分之三以上同意.*三分之二以上書面同意/);
for(const days of ['15','25','十五','二十五']) {
 const timely=route('協會會員大會原通知'+days+'天前才寄出，沒列修章，可臨時動議嗎？',{});
 assert.match(timely.summary,/可以提出/,days);
}
const follow = route('會議依法提前15天通知，補寄會員大會修章議案和對照表要重新起算嗎？',{});
assert(ref(follow));
assert.match(follow.summary,/不必重新起算/);
assert.match(text(follow),/並未明定對照表一定要/);
for (const q of [
 '合作社社員大會可以臨時動議更改章程嗎？',
 '商業公會會員大會可以臨時動議修章嗎？',
 '協會會員大會臨時動議除名及修章可以嗎？',
 '協會理事會可以臨時動議修改章程嗎？',
 '大會可以臨時動議修改章程嗎？',
 '協會會員大會臨時動議修章，會員過世家人代投能不能計入過半？',
 '協會想在明天會員大會臨時動議改章程和調高會費，可以一起表決嗎？'
]) assert(!/會員大會修章/.test(route(q,{})?.category || ''), q);
console.log('charter floor motion regression ok');
