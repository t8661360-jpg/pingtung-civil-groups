const assert=require('node:assert/strict');
const q=require('./meeting-counted-votes');
const a=q('更正，其實是商業同業公會理事會，主席本來有投票，三比三；議案是租場地不是買不動產，還是能再投自己一票嗎？');
assert.match(a.category,/商業同業公會/);assert.match(a.summary,/不能再把同一人.*平手/);assert.match(JSON.stringify(a.steps),/租用，不是購置.*未經有效/);
const b=q('商業同業公會理事只剩六位在場，租臨時上課教室三贊成三反對，主席已投過，還能說他那票算兩次嗎？');
assert.match(b.summary,/6 位.*至少要 4 票.*3 票贊成、3 票反對/);
const c=q('我們是商業同業公會，理事會全體13位，6位在場，3票贊成3票反對，主席已經投票了能再投嗎？');
assert.match(JSON.stringify(c.steps),/全體 13 人.*到場 6 人.*成會也未過半/);
for(const t of ['不是商業同業公會，是一般協會，理事會主席已投過票，三比三，能再投？','商業同業公會理事會要選理事長，兩位同票，主席要加投嗎？','工業同業公會理事會三比三，主席又想投第二票？','商業同業公會理事會購置不動產，主席想再投但三比三？','商業同業公會理事會主席投過，四票贊成二票反對，還要再投嗎？'])assert.notEqual(q(t)?.questionState?.focus,'cross-commerce-board-tie',t);
