'use strict';
/* 人數試算（count-calc.js）和小屏的算法（fact-calc.js）要一致 */
const assert = require('node:assert/strict'), C = require('./count-calc'), { factCalc } = require('./fact-calc');
const A = o => C.assembly(o), B = (o, w) => C.board(o, w || '理事'), today = new Date(2026, 11, 23);
assert.equal(A({}), null); assert.match(A({ N: 87 }).head, /至少要 44 人出席/); assert.match(A({ N: 100 }).head, /至少要 51 人/);
assert.match(A({ N: 60, X: 20, Z: 25 }).rows[0].what, /委託書算 20 張，另外 5 張不能算/); assert.match(A({ N: 60, X: 20, Z: 25 }).head, /可以開會，出席 40 人/);
assert.match(A({ N: 60, X: 20, Z: 5 }).head, /還差 6 人/); assert.equal(A({ N: 60, X: 20, Z: 5 }).ok, false); assert.match(A({ N: 60, X: 30 }).head, /還差 1 人/);
assert.match(A({ N: 60, X: 40, type: 'charter', Y: 26 }).head, /沒有通過/); assert.match(A({ N: 60, X: 40, type: 'charter', Y: 27 }).head, /這個案子通過/); assert.match(A({ N: 60, X: 40, type: 'charter', legal: true, Y: 29 }).head, /沒有通過/); assert.match(A({ N: 60, X: 40, type: 'charter', legal: true, Y: 30 }).head, /這個案子通過/);
assert.match(A({ N: 60, X: 40, type: 'dissolve', legal: true }).rows[1].what, /至少要 40 票/); assert.match(A({ N: 90, X: 50, type: 'dissolve', legal: true }).rows[1].how, /全部同意也不會通過/); assert.match(A({ N: 60, X: 40, Y: 41 }).rows[1].what, /比出席人數還多/); assert.equal(A({ N: 60, X: 61 }).ok, false);
assert.match(A({ N: 60, X: 40, type: 'normal', legal: true }).rows[1].what, /至少要 21 票/); // 一般議案不受法人登記影響
assert.match(B({ N: 9, X: 4 }).head, /還差 1 人/); assert.match(B({ N: 9, X: 5, Y: 3 }).head, /通過$/); assert.match(B({ N: 9, X: 5, Y: 2 }).head, /沒有通過/); assert.match(B({ N: 3 }, '監事').head, /至少要 2 人/);
assert.match(C.seats({ N: 15 }).head, /監事最多 5 人/); assert.match(C.seats({ N: 9 }).head, /監事最多 3 人/); assert.match(C.seats({ N: 13 }).head, /監事最多 3 人/); assert.equal(C.seats({ N: 10 }).ok, false); assert.equal(C.seats({ N: 7 }).ok, false); assert.equal(C.seats({ N: 17 }).ok, false); assert.match(C.seats({ N: 15 }).rows[2].what, /候補理事：最多 5 人；候補監事：最多 1 人/);
for (let N = 10; N <= 300; N += 7) for (const X of [Math.floor(N / 2), Math.floor(N / 2) + 1]) { const a = A({ N, X }), b = factCalc('會員' + N + '人出席' + X + '人可以開大會嗎', { today }); assert.ok(b, N + '/' + X); assert.equal(a.ok === false, /不能開/.test(b.title), N + '/' + X + ' ' + a.head + ' vs ' + b.title); }
for (let X = 11; X < 90; X += 3) { const b = factCalc('會員大會出席' + X + '人，修改章程要幾票', { today }), n = A({ N: 2 * X - 1, X, type: 'charter' }).rows[1].what.match(/(\d+) 票/)[1]; assert.match(b.title, new RegExp('至少要 ' + n + ' 票')); }
/* 引用的條文都在法規資料裡 */
const laws = JSON.parse(require('zlib').gunzipSync(require('fs').readFileSync(__dirname + '/data/statutes.json.gz'))).laws, has = (n, a) => Object.values(laws).some(x => x.name === n && x.articles[a]);
for (const r of [A({ N: 60, X: 40, Z: 3, type: 'charter', legal: true, Y: 30 }), A({ N: 60, X: 50, type: 'dissolve', legal: true }), B({ N: 9, X: 5 }), C.seats({ N: 9 })]) for (const x of r.rows) for (const l of x.law) assert.ok(has(l.name.replace(/第\d+條$/, ''), l.no), l.name);
console.log('count-calc: matches fact-calc and the statutes');
