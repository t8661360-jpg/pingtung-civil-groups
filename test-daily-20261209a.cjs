'use strict';
const assert=require('assert');
const r=require('./round-fixes.js');
const get=q=>r.verifiedRoundAnswer(r.normalizeQuestion(q),{});
assert.match(get('我們協會理事有9人，現在辭了4個，候補理事只有2個，接下來要怎麼辦').summary,/9－4＋2＝7人在任；名額三分之二是6人。已達三分之二/);
assert.match(get('協會理事有9人，目前已經辭了6個，候補理事只有1個，怎麼辦').summary,/9－6＋1＝4人在任[\s\S]*應補選足額/);
const a=get('監事發現理事長用協會的錢支付自己的私人開銷，監事可以怎麼做');
assert.match(a.title,/監事發現公款私用/);
assert.match(a.summary,/臨時監事會議[\s\S]*糾正意見[\s\S]*提報會員/);
/* 沒問監事怎麼做的維持原答案 */
assert.match(get('理事長可以拿協會的錢去自己周轉嗎').title,/生意或私用/);
assert.doesNotMatch((get('合作社監事發現理事主席用公款付自己的開銷，監事可以怎麼做')||{title:''}).title,/監事發現公款私用/);
console.log('ok test-daily-20261209a');
