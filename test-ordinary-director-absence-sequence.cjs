'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {confirmedFailures:ask}=require('./stalled-board-meeting');
test('absence requires board resolution and precludes anticipatory voting',()=>{
 const result=ask('一般協會的理事連續兩次理事會無故缺席，是否須先由理事會決議再由候補遞補？');
 assert.match(result.summary,/視同辭職.*理事會決議通過後解任.*依次遞補.*不能提前投票/);
 assert.match(result.steps[0][1],/不能請他人.*代簽/);
 const fixed=ask('更正，第二次確實有正當理由且已准假',result.stalledBoardContext);
 assert.match(fixed.summary,/不算連續兩次無故缺席/);
});
test('no prior leave request is not proof, and mixed unvoted accounts remain unapproved',()=>{
 const r=ask('我們協會那位理事兩次開會都沒來，也沒請假，候補能直接上去嗎？');
 assert.match(r.summary,/沒請假不等於無故缺席/);
 const m=ask('一般協會理事第一次沒理由缺席，第二次准了病假，候補能接嗎？去年決算沒有表決能報通過嗎？');
 assert.match(m.summary,/不算連續兩次無故缺席/);
 assert.match(m.steps[2][1],/不可寫成通過/);
});
test('excluded organizations and new questions must never reuse the context',()=>{
 const prev={kind:'ordinary-director-absence',status:'unexcused'};
 assert.equal(ask('更正為商業同業公會，第二次有公假，候補能接嗎？',prev),null);
 assert.equal(ask('換一題，普通協會理事長怎麼選？',prev),null);
});
