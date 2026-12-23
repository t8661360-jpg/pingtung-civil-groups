/* 我記下來的事（my-notes.js） */
const assert = require('assert'); const { make, when } = require('./my-notes.js');
let n = 0; const eq = (a, b, m) => { assert.deepEqual(a, b, m); n++; }, ok = (v, m) => { assert(v, m); n++; };
const box = () => { let v = null; return { get: () => v ? JSON.parse(JSON.stringify(v)) : null, set: x => { v = JSON.parse(JSON.stringify(x)); } }; };
const at = s => () => new Date(s + 'T10:00:00');

/* 答案：同一題只留一份、最新的在前面、可以移除、只存題目和標題 */
{ const N = make(box(), at('2026-12-23')); ok(!N.has('理事長可以連任幾次')); N.addAnswer('理事長可以連任幾次', '理事長連任以一次為限'); N.addAnswer('協會多久要改選', '任期最長四年'); N.addAnswer('理事長可以連任幾次', '理事長連任以一次為限，最多兩屆');
  eq(N.list().map(x => x.q), ['理事長可以連任幾次', '協會多久要改選']); eq(Object.keys(N.list()[0]).sort(), ['at', 'q', 't', 'title']); N.remove('ans|協會多久要改選'); eq(N.list().length, 1); ok(!N.addAnswer('', '')); N.clear(); eq(N.list(), []); }

/* 期限：開會員大會（116年1月16日改選），今天 115年12月23日 */
{ const s = box(), N = make(s, at('2026-12-23')); ok(N.addDue('assembly', '2027-01-16', true)); const it = N.list()[0], a = N.next(it); eq([a.when.toISOString().slice(0, 10), a.left], ['2027-01-01', 9]); eq(it.done, []);
  N.mark(N.idOf(it), a.i, true); const b = N.next(N.list()[0]); eq([b.when.toISOString().slice(0, 10), /通知/.test(b.what)], ['2027-01-01', true]); N.mark(N.idOf(it), b.i, true); eq(N.next(N.list()[0]).day, 1); N.mark(N.idOf(it), b.i, false); eq(N.next(N.list()[0]).i, b.i);
  /* 過了幾天再打開：天數跟著變 */
  const M = make(s, at('2027-01-04')); eq(M.next(M.list()[0]).left, -3); eq(M.soon().n.left, -3); eq(make(s, at('2026-12-24')).soon(), null); eq(make(s, at('2026-12-26')).soon().n.left, 6); eq(make(s, at('2027-03-01')).soon(), null, '過了很久就不再提醒');
  /* 同一件事、同一天再記一次：不重複，做好的還在 */
  N.addDue('assembly', '2027-01-16', true); eq(N.list().length, 1); eq(N.list()[0].done, [a.i]); N.addDue('assembly', '2027-01-23', false); eq(N.list().length, 2); }

/* 記下來的時候已經過去的步驟，不當成「過期沒做」 */
{ const N = make(box(), at('2026-12-23')); N.addDue('board', '2026-12-28'); const x = N.next(N.list()[0]); eq([x.day, x.left], [1, 5]); }
/* 備用的「延長後最後期限」不列成下一件要做的事 */
{ const N = make(box(), at('2026-12-23')); N.addDue('permit', '2026-12-01'); const it = N.list()[0], a = N.next(it); eq(a.when.toISOString().slice(0, 10), '2027-06-01'); N.mark(N.idOf(it), a.i, true); eq(N.next(N.list()[0]), null); }
/* 壞掉的資料、不認得的項目不會出錯 */
{ const s = box(); s.set({ items: [null, { t: 'due' }, { t: 'x' }, { t: 'due', kind: 'nope', date: '2027-01-01' }, { t: 'ans', q: 'a', title: 'b' }] }); const N = make(s, at('2026-12-23')); eq(N.list().length, 2); eq(N.next(N.list()[0]), null); eq(N.soon(), null); ok(!N.addDue('nope', '2027-01-01')); ok(!N.addDue('board', '2027-13-45')); }
/* 最多留 24 件 */
{ const N = make(box(), at('2026-12-23')); for (let i = 0; i < 40; i++) N.addAnswer('題' + i, 't'); eq(N.list().length, 24); eq(N.list()[0].q, '題39'); }
eq([0, 1, 5, -2].map(when), ['今天', '明天', '還有 5 天', '過了 2 天']);
console.log('my notes:', n, 'checks passed');
