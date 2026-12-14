'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {priorityAnswer}=require('./closeout-priority-answers.js');
const cases=[
 ['理事只剩5人出席3人可以開會嗎','過半數要 3 人','已達出席門檻','缺席不從應出席數扣除'],
 ['理事15人，開會中走了8人，剩7人可以繼續開嗎','過半數是 8 人','未達門檻','清查動議'],
 ['協會的理事現任有七人，親自出席四人能不能成會','過半數要 4 人','已達出席門檻','出缺'],
 ['理事現任有8人，出席4人可以開會嗎','過半數要 5 人','未達成會門檻','缺席不從應出席數扣除']
];
for(const [q,...checks] of cases)test(q,()=>{
 const r=priorityAnswer(q);
 assert.equal(r?.category,'一般協會｜理事會出席門檻');
 for(const term of checks)assert.ok([r.title,r.summary,...r.steps.flat()].join(' ').includes(term),term);
});
for(const q of [
 '合作社理事9人出席4人可以開會嗎','協會理事15人，開會中走了8人，剩8人可以繼續開嗎','理事只剩5人出席3人可以開會嗎？要不要補選？',
 '監事現任有5人，出席3人可以開會嗎'
])test('不截走：'+q,()=>assert.notEqual(priorityAnswer(q)?.category,'一般協會｜理事會出席門檻'));
