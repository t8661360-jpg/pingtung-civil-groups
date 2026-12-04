const{test}=require('node:test');
const assert=require('node:assert/strict');
const f=require('./association-live-quorum-recount').liveAssemblyMotion;
test('formal floor-count can appear after motion, in oral and reverse order',()=>{
 const qs=['一般協會應到100名。會員大會中清查動議已表決通過，依法清點在場只有50人，可以繼續作決議嗎？','一般協會一百個會員，開大會開到一半，清點這件事有通過，點完剩剛好五十個人，還要不要投票？','50位是清查動議依法通過後的實際清點在場數，不是原簽到數。一般協會應到100名，主席要宣布散會嗎？'];
 for(const q of qs)assert.match(f(q).summary,/主席應立即宣布散會，不能再表決/);
});
test('unvoted topics and records survive mixed query and a corrected vote',()=>{
 const r=f('一般協會會員大會，100位應到、依法清查通過後只剩50人在場。還可不可以表決除名、未表決怎麼記、多久報原會議紀錄？');
 assert.match(r.summary,/未達 51/);
 assert.match(r.steps.flat().join(''),/實際閉會後30日/);
 assert.match(r.steps.flat().join(''),/未表決的議案/);
 const c=f('更正，我們實點確定剩51位，不是50位，清查動議確有表決通過，應到100。一般議案26票已同意，這些條件夠嗎？',r.associationQuorumRecount);
 assert.match(c.summary,/已達 51 人/);assert.match(c.steps.flat().join(''),/26 票達到/);
});
test('does not equate estimates or missing facts with a completed formal count',()=>{
 for(const q of ['一般協會會員大會100人應到，有人私下清點剩50，沒有表決清查動議，可以繼續嗎？',
 '一般協會會員大會應到100，清查動議還沒表決，自己點剩50，繼續嗎？']){
   assert.doesNotMatch(f(q)?.summary??'',/應立即宣布/);
 }
 assert.equal(f('普通合作社社員大會清查動議通過，依法清點剩50人，可以繼續嗎？'),null);
});
